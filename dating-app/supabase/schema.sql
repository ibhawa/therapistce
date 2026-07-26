-- Spark dating app schema
-- Run in the Supabase SQL editor (or via `supabase db push`) on a fresh project.

create extension if not exists "pgcrypto";

-- =========================================================
-- PROFILES
-- =========================================================
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 60),
  birthdate date not null,
  gender text not null check (gender in ('man', 'woman', 'nonbinary', 'other')),
  preference text not null check (preference in ('men', 'women', 'everyone')),
  bio text not null default '' check (char_length(bio) <= 150),
  photos text[] not null default '{}',
  lat double precision,
  lng double precision,
  geohash text,
  is_premium boolean not null default false,
  premium_until timestamptz,
  created_at timestamptz not null default now(),
  last_active timestamptz not null default now(),

  constraint age_at_least_18 check (birthdate <= (current_date - interval '18 years'))
);

create index if not exists profiles_geohash_idx on profiles (geohash);
create index if not exists profiles_preference_idx on profiles (preference);

-- =========================================================
-- SWIPES
-- =========================================================
create table if not exists swipes (
  id uuid primary key default gen_random_uuid(),
  swiper_id uuid not null references profiles (id) on delete cascade,
  swipee_id uuid not null references profiles (id) on delete cascade,
  direction text not null check (direction in ('like', 'pass')),
  created_at timestamptz not null default now(),
  unique (swiper_id, swipee_id)
);

create index if not exists swipes_swipee_idx on swipes (swipee_id, direction);

-- =========================================================
-- MATCHES  (user_a is always the lexicographically smaller uuid)
-- =========================================================
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references profiles (id) on delete cascade,
  user_b uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_a, user_b),
  constraint ordered_pair check (user_a < user_b)
);

-- =========================================================
-- MESSAGES
-- =========================================================
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches (id) on delete cascade,
  sender_id uuid not null references profiles (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists messages_match_idx on messages (match_id, created_at);

-- =========================================================
-- BLOCKS  (blocking severs any match + hides the profile permanently)
-- =========================================================
create table if not exists blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references profiles (id) on delete cascade,
  blocked_id uuid not null references profiles (id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id)
);

-- =========================================================
-- SUBSCRIPTIONS (premium paywall placeholder — swap `provider` /
-- `provider_ref` for real Stripe/RevenueCat identifiers later)
-- =========================================================
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  plan text not null check (plan in ('monthly', 'annual')),
  status text not null check (status in ('active', 'canceled', 'expired')),
  started_at timestamptz not null default now(),
  current_period_end timestamptz not null,
  provider text not null default 'simulated' check (provider in ('simulated', 'stripe', 'revenuecat')),
  provider_ref text
);

create index if not exists subscriptions_user_idx on subscriptions (user_id, status);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table profiles enable row level security;
alter table swipes enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;
alter table blocks enable row level security;
alter table subscriptions enable row level security;

-- Profiles: everyone can read profiles that haven't blocked/been blocked
-- by them; a user can only write their own row.
create policy "profiles_select" on profiles
  for select using (
    auth.uid() = id
    or not exists (
      select 1 from blocks
      where (blocker_id = auth.uid() and blocked_id = profiles.id)
         or (blocker_id = profiles.id and blocked_id = auth.uid())
    )
  );

create policy "profiles_insert_own" on profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- Swipes: a user can create/read swipes they authored; a swipee can see
-- that someone liked them only via the RPC (security definer) below.
create policy "swipes_insert_own" on swipes
  for insert with check (auth.uid() = swiper_id);

create policy "swipes_select_own" on swipes
  for select using (auth.uid() = swiper_id);

-- Matches: readable by either participant.
create policy "matches_select_participant" on matches
  for select using (auth.uid() = user_a or auth.uid() = user_b);

-- Messages: only participants of the match, and only if neither has
-- blocked the other, may read/write.
create policy "messages_select_participant" on messages
  for select using (
    exists (
      select 1 from matches m
      where m.id = messages.match_id
        and (auth.uid() = m.user_a or auth.uid() = m.user_b)
    )
  );

create policy "messages_insert_participant" on messages
  for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from matches m
      where m.id = messages.match_id
        and (auth.uid() = m.user_a or auth.uid() = m.user_b)
    )
  );

-- Blocks: a user manages only their own outgoing blocks.
create policy "blocks_insert_own" on blocks
  for insert with check (auth.uid() = blocker_id);

create policy "blocks_select_own" on blocks
  for select using (auth.uid() = blocker_id);

-- Subscriptions: a user manages only their own subscription rows.
create policy "subscriptions_all_own" on subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================================
-- FUNCTION: record_swipe
-- Records a like/pass and, when it completes a mutual like, creates the
-- match row atomically. Returns the new match id (or null).
-- =========================================================
create or replace function record_swipe(p_swipee_id uuid, p_direction text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_swiper_id uuid := auth.uid();
  v_reciprocal_exists boolean;
  v_match_id uuid;
  v_user_a uuid;
  v_user_b uuid;
begin
  insert into swipes (swiper_id, swipee_id, direction)
  values (v_swiper_id, p_swipee_id, p_direction)
  on conflict (swiper_id, swipee_id) do update set direction = excluded.direction;

  if p_direction <> 'like' then
    return null;
  end if;

  select exists (
    select 1 from swipes
    where swiper_id = p_swipee_id
      and swipee_id = v_swiper_id
      and direction = 'like'
  ) into v_reciprocal_exists;

  if not v_reciprocal_exists then
    return null;
  end if;

  v_user_a := least(v_swiper_id, p_swipee_id);
  v_user_b := greatest(v_swiper_id, p_swipee_id);

  insert into matches (user_a, user_b)
  values (v_user_a, v_user_b)
  on conflict (user_a, user_b) do nothing
  returning id into v_match_id;

  if v_match_id is null then
    select id into v_match_id from matches where user_a = v_user_a and user_b = v_user_b;
  end if;

  return v_match_id;
end;
$$;

-- =========================================================
-- FUNCTION: block_and_unmatch
-- Blocks a user, deletes any match + messages between the two users.
-- =========================================================
create or replace function block_and_unmatch(p_blocked_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_blocker_id uuid := auth.uid();
  v_user_a uuid := least(v_blocker_id, p_blocked_id);
  v_user_b uuid := greatest(v_blocker_id, p_blocked_id);
begin
  insert into blocks (blocker_id, blocked_id, reason)
  values (v_blocker_id, p_blocked_id, p_reason)
  on conflict (blocker_id, blocked_id) do nothing;

  delete from matches where user_a = v_user_a and user_b = v_user_b;
end;
$$;

-- =========================================================
-- FUNCTION: nearby_profiles
-- Geohash-prefix search: candidate rows are narrowed by an indexed
-- prefix match against the caller-supplied cell list (the search cell +
-- its 8 neighbors, computed client-side), then refined with an exact
-- Haversine distance filter/order. This keeps the scan cheap even on
-- large tables instead of computing distance for every row.
-- =========================================================
create or replace function nearby_profiles(
  p_lat double precision,
  p_lng double precision,
  p_radius_miles double precision,
  p_geohash_prefixes text[],
  p_preference text,
  p_viewer_gender text
)
returns setof profiles
language sql
security definer
set search_path = public
as $$
  select p.*
  from profiles p
  where p.id <> auth.uid()
    and p.lat is not null
    and p.lng is not null
    and exists (
      select 1 from unnest(p_geohash_prefixes) prefix
      where p.geohash like prefix || '%'
    )
    and (p_preference = 'everyone' or p.gender = case p_preference when 'men' then 'man' when 'women' then 'woman' else p.gender end)
    and (p.preference = 'everyone' or p.preference = p_viewer_gender)
    and not exists (select 1 from swipes s where s.swiper_id = auth.uid() and s.swipee_id = p.id)
    and not exists (
      select 1 from blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = auth.uid())
    )
    and (
      3958.8 * acos(
        least(1.0, greatest(-1.0,
          cos(radians(p_lat)) * cos(radians(p.lat)) * cos(radians(p.lng) - radians(p_lng))
          + sin(radians(p_lat)) * sin(radians(p.lat))
        ))
      )
    ) <= p_radius_miles
  order by (
    3958.8 * acos(
      least(1.0, greatest(-1.0,
        cos(radians(p_lat)) * cos(radians(p.lat)) * cos(radians(p.lng) - radians(p_lng))
        + sin(radians(p_lat)) * sin(radians(p.lat))
      ))
    )
  ) asc
  limit 50;
$$;

-- Realtime: allow subscribing to new messages within a match.
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table matches;
