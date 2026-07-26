import { isSupabaseConfigured } from './supabase';
import { demoClient } from './demoClient';
import { supabaseDataClient } from './supabaseClient';
import { DataClient } from './dataClient';

// Single entry point the rest of the app talks to. Swaps automatically
// between the localStorage-backed demo implementation and the real
// Supabase-backed one depending on whether VITE_SUPABASE_URL / ANON_KEY
// are set (see lib/supabase.ts).
export const backend: DataClient = isSupabaseConfigured ? supabaseDataClient : demoClient;
