import { DataClient, AuthUser, NearbyParams } from './dataClient';
import { Match, Message, Profile, ProfileWithDistance, Subscription, SwipeDirection, PlanType } from '../types';
import { buildSeedProfiles } from './demoSeed';
import { encodeGeohash, neighborGeohashes, precisionForRadiusMiles } from './geohash';
import { haversineMiles } from './distance';

const LS_KEYS = {
  session: 'spark_demo_session',
  credentials: 'spark_demo_credentials',
  profiles: 'spark_demo_profiles',
  swipes: 'spark_demo_swipes',
  matches: 'spark_demo_matches',
  messages: 'spark_demo_messages',
  blocks: 'spark_demo_blocks',
  subscriptions: 'spark_demo_subscriptions',
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeded() {
  const existing = read<Profile[] | null>(LS_KEYS.profiles, null);
  if (!existing || existing.length === 0) {
    write(LS_KEYS.profiles, buildSeedProfiles());
  }
}

function uuid(): string {
  return crypto.randomUUID();
}

// ~70% of seeded demo profiles like back, chosen deterministically from
// the profile id so behavior is stable across reloads of the same seed.
function likesBackDeterministically(profileId: string): boolean {
  let hash = 0;
  for (let i = 0; i < profileId.length; i++) hash = (hash * 31 + profileId.charCodeAt(i)) >>> 0;
  return hash % 10 < 7;
}

const messageListeners = new Map<string, Set<(m: Message) => void>>();

function emitMessage(message: Message) {
  const listeners = messageListeners.get(message.matchId);
  if (listeners) listeners.forEach((cb) => cb(message));
}

let authListeners: ((u: AuthUser | null) => void)[] = [];

function broadcastAuth(user: AuthUser | null) {
  authListeners.forEach((cb) => cb(user));
}

export const demoClient: DataClient = {
  async signUp(email, password) {
    ensureSeeded();
    const credentials = read<Record<string, { id: string; password: string }>>(LS_KEYS.credentials, {});
    if (credentials[email]) {
      throw new Error('An account with this email already exists.');
    }
    const id = uuid();
    credentials[email] = { id, password };
    write(LS_KEYS.credentials, credentials);
    const user: AuthUser = { id, email };
    write(LS_KEYS.session, user);
    broadcastAuth(user);
    return user;
  },

  async signIn(email, password) {
    ensureSeeded();
    const credentials = read<Record<string, { id: string; password: string }>>(LS_KEYS.credentials, {});
    const entry = credentials[email];
    if (!entry || entry.password !== password) {
      throw new Error('Invalid email or password.');
    }
    const user: AuthUser = { id: entry.id, email };
    write(LS_KEYS.session, user);
    broadcastAuth(user);
    return user;
  },

  async signOut() {
    localStorage.removeItem(LS_KEYS.session);
    broadcastAuth(null);
  },

  async getCurrentUser() {
    ensureSeeded();
    return read<AuthUser | null>(LS_KEYS.session, null);
  },

  onAuthChange(cb) {
    authListeners.push(cb);
    return () => {
      authListeners = authListeners.filter((l) => l !== cb);
    };
  },

  async getProfile(id) {
    const profiles = read<Profile[]>(LS_KEYS.profiles, []);
    return profiles.find((p) => p.id === id) ?? null;
  },

  async saveProfile(profile) {
    const profiles = read<Profile[]>(LS_KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.id === profile.id);
    const next = idx >= 0 ? { ...profiles[idx], ...profile } : profile;
    if (idx >= 0) profiles[idx] = next;
    else profiles.push(next);
    write(LS_KEYS.profiles, profiles);
    return next;
  },

  async uploadPhoto(_userId, _slotIndex, file) {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  async updateLocation(id, lat, lng) {
    const profiles = read<Profile[]>(LS_KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.id === id);
    if (idx >= 0) {
      profiles[idx] = { ...profiles[idx], lat, lng, geohash: encodeGeohash(lat, lng, 7) };
      write(LS_KEYS.profiles, profiles);
    }
  },

  async getNearbyProfiles({ lat, lng, radiusMiles, viewerId, preference, viewerGender }: NearbyParams) {
    const profiles = read<Profile[]>(LS_KEYS.profiles, []);
    const swipes = read<{ swiperId: string; swipeeId: string }[]>(LS_KEYS.swipes, []);
    const blocks = read<{ blockerId: string; blockedId: string }[]>(LS_KEYS.blocks, []);

    const precision = precisionForRadiusMiles(radiusMiles);
    const candidateCells = new Set(neighborGeohashes(lat, lng, precision));

    const alreadySwiped = new Set(swipes.filter((s) => s.swiperId === viewerId).map((s) => s.swipeeId));
    const blockedIds = new Set(
      blocks
        .filter((b) => b.blockerId === viewerId || b.blockedId === viewerId)
        .map((b) => (b.blockerId === viewerId ? b.blockedId : b.blockerId))
    );

    const results: ProfileWithDistance[] = [];
    for (const p of profiles) {
      if (p.id === viewerId) continue;
      if (p.lat === null || p.lng === null) continue;
      if (alreadySwiped.has(p.id) || blockedIds.has(p.id)) continue;
      if (preference !== 'everyone') {
        const wantsGender = preference === 'men' ? 'man' : 'woman';
        if (p.gender !== wantsGender) continue;
      }
      if (p.preference !== 'everyone') {
        const theyWant = p.preference === 'men' ? 'man' : 'woman';
        if (theyWant !== viewerGender) continue;
      }

      const cell = p.geohash ? p.geohash.slice(0, precision) : encodeGeohash(p.lat, p.lng, precision);
      if (!candidateCells.has(cell)) continue;

      const distanceMiles = haversineMiles(lat, lng, p.lat, p.lng);
      if (distanceMiles > radiusMiles) continue;

      results.push({ ...p, distanceMiles });
    }

    results.sort((a, b) => (a.distanceMiles ?? 0) - (b.distanceMiles ?? 0));
    return results.slice(0, 50);
  },

  async recordSwipe(swiperId, swipeeId, direction: SwipeDirection) {
    const swipes = read<{ id: string; swiperId: string; swipeeId: string; direction: SwipeDirection; createdAt: string }[]>(
      LS_KEYS.swipes,
      []
    );
    const existingIdx = swipes.findIndex((s) => s.swiperId === swiperId && s.swipeeId === swipeeId);
    const record = { id: uuid(), swiperId, swipeeId, direction, createdAt: new Date().toISOString() };
    if (existingIdx >= 0) swipes[existingIdx] = record;
    else swipes.push(record);
    write(LS_KEYS.swipes, swipes);

    if (direction !== 'like') return null;

    let reciprocal = swipes.some(
      (s) => s.swiperId === swipeeId && s.swipeeId === swiperId && s.direction === 'like'
    );

    // Demo mode has no second real user to reciprocate likes, so seeded
    // profiles "like back" with a per-profile deterministic chance —
    // otherwise the match flow could never be exercised.
    if (!reciprocal && swipeeId.startsWith('demo-') && likesBackDeterministically(swipeeId)) {
      swipes.push({ id: uuid(), swiperId: swipeeId, swipeeId: swiperId, direction: 'like', createdAt: new Date().toISOString() });
      write(LS_KEYS.swipes, swipes);
      reciprocal = true;
    }

    if (!reciprocal) return null;

    const matches = read<Match[]>(LS_KEYS.matches, []);
    const userA = swiperId < swipeeId ? swiperId : swipeeId;
    const userB = swiperId < swipeeId ? swipeeId : swiperId;
    const existingMatch = matches.find((m) => m.userA === userA && m.userB === userB);
    if (existingMatch) return existingMatch.id;

    const match: Match = { id: uuid(), userA, userB, createdAt: new Date().toISOString() };
    matches.push(match);
    write(LS_KEYS.matches, matches);
    return match.id;
  },

  async listMatches(userId) {
    const matches = read<Match[]>(LS_KEYS.matches, []);
    const profiles = read<Profile[]>(LS_KEYS.profiles, []);
    const messages = read<Message[]>(LS_KEYS.messages, []);

    return matches
      .filter((m) => m.userA === userId || m.userB === userId)
      .map((m) => {
        const otherId = m.userA === userId ? m.userB : m.userA;
        const otherUser = profiles.find((p) => p.id === otherId);
        const matchMessages = messages
          .filter((msg) => msg.matchId === m.id)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        const lastMessage = matchMessages[matchMessages.length - 1] ?? null;
        const unreadCount = matchMessages.filter((msg) => msg.senderId !== userId && !msg.readAt).length;
        return { ...m, otherUser, lastMessage, unreadCount };
      })
      .sort((a, b) => {
        const at = a.lastMessage?.createdAt ?? a.createdAt;
        const bt = b.lastMessage?.createdAt ?? b.createdAt;
        return bt.localeCompare(at);
      });
  },

  async listMessages(matchId) {
    const messages = read<Message[]>(LS_KEYS.messages, []);
    return messages.filter((m) => m.matchId === matchId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async sendMessage(matchId, senderId, content) {
    const messages = read<Message[]>(LS_KEYS.messages, []);
    const message: Message = {
      id: uuid(),
      matchId,
      senderId,
      content,
      createdAt: new Date().toISOString(),
      readAt: null,
    };
    messages.push(message);
    write(LS_KEYS.messages, messages);
    emitMessage(message);

    maybeAutoReply(matchId, senderId);

    return message;
  },

  subscribeMessages(matchId, cb) {
    if (!messageListeners.has(matchId)) messageListeners.set(matchId, new Set());
    messageListeners.get(matchId)!.add(cb);
    return () => {
      messageListeners.get(matchId)?.delete(cb);
    };
  },

  async blockAndUnmatch(blockerId, blockedId, reason) {
    const blocks = read<{ id: string; blockerId: string; blockedId: string; reason: string | null; createdAt: string }[]>(
      LS_KEYS.blocks,
      []
    );
    if (!blocks.some((b) => b.blockerId === blockerId && b.blockedId === blockedId)) {
      blocks.push({ id: uuid(), blockerId, blockedId, reason: reason ?? null, createdAt: new Date().toISOString() });
      write(LS_KEYS.blocks, blocks);
    }

    const matches = read<Match[]>(LS_KEYS.matches, []);
    const userA = blockerId < blockedId ? blockerId : blockedId;
    const userB = blockerId < blockedId ? blockedId : blockerId;
    write(
      LS_KEYS.matches,
      matches.filter((m) => !(m.userA === userA && m.userB === userB))
    );
  },

  async getActiveSubscription(userId) {
    const subs = read<Subscription[]>(LS_KEYS.subscriptions, []);
    return subs.find((s) => s.userId === userId && s.status === 'active') ?? null;
  },

  async purchaseSubscription(userId, plan: PlanType) {
    const subs = read<Subscription[]>(LS_KEYS.subscriptions, []);
    const now = new Date();
    const periodEnd = new Date(now);
    if (plan === 'monthly') periodEnd.setMonth(periodEnd.getMonth() + 1);
    else periodEnd.setFullYear(periodEnd.getFullYear() + 1);

    const sub: Subscription = {
      id: uuid(),
      userId,
      plan,
      status: 'active',
      startedAt: now.toISOString(),
      currentPeriodEnd: periodEnd.toISOString(),
      provider: 'simulated',
      providerRef: `demo_${uuid().slice(0, 8)}`,
    };
    write(
      LS_KEYS.subscriptions,
      [...subs.filter((s) => s.userId !== userId), sub]
    );

    const profiles = read<Profile[]>(LS_KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.id === userId);
    if (idx >= 0) {
      profiles[idx] = { ...profiles[idx], isPremium: true, premiumUntil: periodEnd.toISOString() };
      write(LS_KEYS.profiles, profiles);
    }

    return sub;
  },
};

// Lightweight canned auto-reply so the chat feature feels alive in demo
// mode without a second real user; only fires for seeded demo profiles.
function maybeAutoReply(matchId: string, senderId: string) {
  const matches = read<Match[]>(LS_KEYS.matches, []);
  const match = matches.find((m) => m.id === matchId);
  if (!match) return;
  const otherId = match.userA === senderId ? match.userB : match.userA;
  if (!otherId.startsWith('demo-')) return;

  const replies = [
    "Haha, I was just about to message you!",
    "That's a great question — tell me more?",
    "I'm in, when works for you?",
    "Okay that made me laugh out loud.",
    "Wait, no way, same!",
  ];
  const reply = replies[Math.floor(Math.random() * replies.length)];

  setTimeout(() => {
    const messages = read<Message[]>(LS_KEYS.messages, []);
    const message: Message = {
      id: uuid(),
      matchId,
      senderId: otherId,
      content: reply,
      createdAt: new Date().toISOString(),
      readAt: null,
    };
    messages.push(message);
    write(LS_KEYS.messages, messages);
    emitMessage(message);
  }, 1200 + Math.random() * 1200);
}
