import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey && !url.includes('your-project'));

// When no Supabase project is configured yet, the app falls back to an
// in-memory demo mode (see lib/demoStore.ts) so the UI is fully usable
// out of the box. Point VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY at a
// real project (with supabase/schema.sql applied) to go live.
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;
