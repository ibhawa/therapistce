# Spark — a responsive dating app

A full-stack dating app built with **React + TypeScript + Tailwind CSS** on the
frontend and **Supabase** (Postgres + Auth + Realtime + Storage) on the backend.
It lives in this `dating-app/` directory as a self-contained project, separate
from the TherapistCE site at the repo root.

Mobile viewports get a Tinder-style swipe deck; wide desktop viewports get a
responsive discovery grid. Both share the same data layer.

## Features

- **Onboarding & auth** — email/password signup (Google/Apple OAuth buttons are
  wired up as placeholders), multi-step profile setup: name, birthdate
  (18+ enforced), gender, dating preference, a 150-character bio, and exactly
  4 photo slots.
- **Geolocation discovery** — requests the browser's GPS location on login,
  saves it to the profile, and lets users drag a 5–50 mile distance slider.
  Nearby search buckets profiles by **geohash** prefix (see
  `src/lib/geohash.ts` and the `nearby_profiles` SQL function) so a large
  table doesn't need a full-table distance scan — the geohash prefix narrows
  the candidate set, then an exact Haversine distance filter/sort runs on
  just those rows.
- **Matching & real-time chat** — mutual likes create a match and trigger an
  "It's a Match!" modal. A Chats tab lists every match with its last message;
  opening one gives a real-time chat window (Supabase Realtime in production,
  an in-memory pub/sub in demo mode) with sender/receiver bubbles and
  timestamps. A **Block & Report** button on chat windows and profile cards
  instantly unmatches and permanently hides that profile.
- **Premium paywall** — a Monthly ($9.99) / Annual ($59.99) paywall modal with
  perk highlights (unlimited swipes, profile boost, see who likes you) and a
  simulated purchase flow with a clearly marked spot to swap in the Stripe Web
  SDK or RevenueCat.

## Tech stack

- Vite + React 18 + TypeScript
- Tailwind CSS (coral/violet accent design system, rounded cards, motion)
- Framer Motion (swipe gestures, match modal, transitions)
- Supabase (`@supabase/supabase-js`) for Postgres, Auth, Realtime, Storage
- React Router

## Getting started

```bash
cd dating-app
npm install
npm run dev
```

The app runs in **demo mode** out of the box — no backend required. It uses
an in-memory/localStorage data layer (`src/lib/demoClient.ts`) seeded with a
dozen mock profiles around a sample location, so every flow (onboarding,
swiping, matching, chat, block/report, premium purchase) is fully testable
immediately.

### Going live with Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor — it creates all tables, row
   level security policies, and the `record_swipe` / `block_and_unmatch` /
   `nearby_profiles` functions.
3. Create a public Storage bucket named `photos`.
4. Copy `.env.example` to `.env.local` and fill in your project's URL and
   anon key:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Restart the dev server. The app automatically switches from demo mode to
   the real Supabase-backed client (`src/lib/supabaseClient.ts`) whenever
   those env vars are set.

### Wiring up real payments

`src/components/premium/PaywallModal.tsx` calls
`backend.purchaseSubscription()`, which is implemented once for demo mode and
once for Supabase (`src/lib/demoClient.ts` / `src/lib/supabaseClient.ts`).
Swap the body of the Supabase implementation for a real Stripe Checkout
session or RevenueCat purchase call, then persist the confirmed entitlement
the same way it does today.

## Project structure

```
src/
  components/
    onboarding/     multi-step signup + profile setup
    discovery/       swipe deck, discovery grid, distance slider
    matches/         match modal, chats list, chat window, message bubble
    premium/         paywall modal
    profile/         block & report
    layout/          responsive top bar / bottom nav shell
  contexts/          AuthContext (session + profile state)
  hooks/             geolocation, nearby profiles, matches, chat
  lib/               geohash, distance, Supabase client, demo data layer
  pages/             route-level screens
supabase/
  schema.sql         tables, RLS policies, RPC functions
```
