import { supabase } from './supabase';
import { DataClient, AuthUser, NearbyParams } from './dataClient';
import { Match, Message, Profile, ProfileWithDistance, Subscription, SwipeDirection, PlanType } from '../types';
import { encodeGeohash, neighborGeohashes, precisionForRadiusMiles } from './geohash';
import { haversineMiles } from './distance';

function requireClient() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function rowToProfile(row: any): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    birthdate: row.birthdate,
    gender: row.gender,
    preference: row.preference,
    bio: row.bio,
    photos: row.photos ?? [],
    lat: row.lat,
    lng: row.lng,
    geohash: row.geohash,
    isPremium: row.is_premium,
    premiumUntil: row.premium_until,
    createdAt: row.created_at,
  };
}

function profileToRow(p: Profile) {
  return {
    id: p.id,
    full_name: p.fullName,
    birthdate: p.birthdate,
    gender: p.gender,
    preference: p.preference,
    bio: p.bio,
    photos: p.photos,
    lat: p.lat,
    lng: p.lng,
    geohash: p.geohash,
  };
}

function rowToMessage(row: any): Message {
  return {
    id: row.id,
    matchId: row.match_id,
    senderId: row.sender_id,
    content: row.content,
    createdAt: row.created_at,
    readAt: row.read_at,
  };
}

function rowToMatch(row: any): Match {
  return {
    id: row.id,
    userA: row.user_a,
    userB: row.user_b,
    createdAt: row.created_at,
  };
}

function rowToSubscription(row: any): Subscription {
  return {
    id: row.id,
    userId: row.user_id,
    plan: row.plan,
    status: row.status,
    startedAt: row.started_at,
    currentPeriodEnd: row.current_period_end,
    provider: row.provider,
    providerRef: row.provider_ref,
  };
}

export const supabaseDataClient: DataClient = {
  async signUp(email, password) {
    const client = requireClient();
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) throw error;
    if (!data.user) throw new Error('Sign up did not return a user.');
    return { id: data.user.id, email: data.user.email ?? email };
  },

  async signIn(email, password) {
    const client = requireClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { id: data.user.id, email: data.user.email ?? email };
  },

  async signOut() {
    const client = requireClient();
    await client.auth.signOut();
  },

  async getCurrentUser() {
    const client = requireClient();
    const { data } = await client.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    return { id: user.id, email: user.email ?? '' };
  },

  onAuthChange(cb) {
    const client = requireClient();
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      cb(user ? { id: user.id, email: user.email ?? '' } : null);
    });
    return () => data.subscription.unsubscribe();
  },

  async getProfile(id) {
    const client = requireClient();
    const { data, error } = await client.from('profiles').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data ? rowToProfile(data) : null;
  },

  async saveProfile(profile) {
    const client = requireClient();
    const { data, error } = await client
      .from('profiles')
      .upsert(profileToRow(profile))
      .select()
      .single();
    if (error) throw error;
    return rowToProfile(data);
  },

  async uploadPhoto(userId, slotIndex, file) {
    const client = requireClient();
    const path = `${userId}/${slotIndex}-${Date.now()}.${file.name.split('.').pop() ?? 'jpg'}`;
    const { error } = await client.storage.from('photos').upload(path, file, { upsert: true });
    if (error) throw error;
    const { data } = client.storage.from('photos').getPublicUrl(path);
    return data.publicUrl;
  },

  async updateLocation(id, lat, lng) {
    const client = requireClient();
    const { error } = await client
      .from('profiles')
      .update({ lat, lng, geohash: encodeGeohash(lat, lng, 7) })
      .eq('id', id);
    if (error) throw error;
  },

  async getNearbyProfiles({ lat, lng, radiusMiles, preference, viewerGender }: NearbyParams) {
    const client = requireClient();
    const precision = precisionForRadiusMiles(radiusMiles);
    const prefixes = neighborGeohashes(lat, lng, precision);

    const { data, error } = await client.rpc('nearby_profiles', {
      p_lat: lat,
      p_lng: lng,
      p_radius_miles: radiusMiles,
      p_geohash_prefixes: prefixes,
      p_preference: preference,
      p_viewer_gender: viewerGender,
    });
    if (error) throw error;

    return (data ?? []).map((row: any): ProfileWithDistance => ({
      ...rowToProfile(row),
      distanceMiles: row.lat != null && row.lng != null ? haversineMiles(lat, lng, row.lat, row.lng) : null,
    }));
  },

  async recordSwipe(_swiperId, swipeeId, direction: SwipeDirection) {
    const client = requireClient();
    const { data, error } = await client.rpc('record_swipe', {
      p_swipee_id: swipeeId,
      p_direction: direction,
    });
    if (error) throw error;
    return data ?? null;
  },

  async listMatches(userId) {
    const client = requireClient();
    const { data, error } = await client
      .from('matches')
      .select('*')
      .or(`user_a.eq.${userId},user_b.eq.${userId}`)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const matches = (data ?? []).map(rowToMatch);
    const otherIds = matches.map((m) => (m.userA === userId ? m.userB : m.userA));
    const { data: profileRows } = await client.from('profiles').select('*').in('id', otherIds.length ? otherIds : ['']);
    const profileById = new Map((profileRows ?? []).map((r: any) => [r.id, rowToProfile(r)]));

    const results: Match[] = [];
    for (const m of matches) {
      const otherId = m.userA === userId ? m.userB : m.userA;
      const { data: lastMsgRows } = await client
        .from('messages')
        .select('*')
        .eq('match_id', m.id)
        .order('created_at', { ascending: false })
        .limit(1);
      const lastMessage = lastMsgRows && lastMsgRows[0] ? rowToMessage(lastMsgRows[0]) : null;
      results.push({ ...m, otherUser: profileById.get(otherId), lastMessage });
    }
    return results;
  },

  async listMessages(matchId) {
    const client = requireClient();
    const { data, error } = await client
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []).map(rowToMessage);
  },

  async sendMessage(matchId, senderId, content) {
    const client = requireClient();
    const { data, error } = await client
      .from('messages')
      .insert({ match_id: matchId, sender_id: senderId, content })
      .select()
      .single();
    if (error) throw error;
    return rowToMessage(data);
  },

  subscribeMessages(matchId, cb) {
    const client = requireClient();
    const channel = client
      .channel(`messages:${matchId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${matchId}` },
        (payload) => cb(rowToMessage(payload.new))
      )
      .subscribe();
    return () => {
      client.removeChannel(channel);
    };
  },

  async blockAndUnmatch(_blockerId, blockedId, reason) {
    const client = requireClient();
    const { error } = await client.rpc('block_and_unmatch', {
      p_blocked_id: blockedId,
      p_reason: reason ?? null,
    });
    if (error) throw error;
  },

  async getActiveSubscription(userId) {
    const client = requireClient();
    const { data, error } = await client
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle();
    if (error) throw error;
    return data ? rowToSubscription(data) : null;
  },

  async purchaseSubscription(userId, plan: PlanType) {
    // Placeholder for real billing. Swap this body for a call to your
    // backend endpoint that verifies a Stripe Checkout session or a
    // RevenueCat webhook, then writes the resulting subscription row.
    const client = requireClient();
    const now = new Date();
    const periodEnd = new Date(now);
    if (plan === 'monthly') periodEnd.setMonth(periodEnd.getMonth() + 1);
    else periodEnd.setFullYear(periodEnd.getFullYear() + 1);

    const { data, error } = await client
      .from('subscriptions')
      .insert({
        user_id: userId,
        plan,
        status: 'active',
        current_period_end: periodEnd.toISOString(),
        provider: 'simulated',
      })
      .select()
      .single();
    if (error) throw error;

    await client.from('profiles').update({ is_premium: true, premium_until: periodEnd.toISOString() }).eq('id', userId);

    return rowToSubscription(data);
  },
};
