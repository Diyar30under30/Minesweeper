// Supabase client — configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
// Without these variables the client is disabled (null) and the app runs in local-only mode.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

let _client: SupabaseClient | null = null;

async function createClient() {
  const { createClient: create } = await import('@supabase/supabase-js');
  return create(supabaseUrl!, supabaseAnonKey!);
}

export async function getSupabase(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  if (!_client) _client = await createClient();
  return _client;
}

// ----------- Typed DB helpers -----------

export interface DbProfile {
  id: string;
  username: string | null;
  city: string | null;
  avatar_url: string | null;
  theme: 'light' | 'dark' | 'high-contrast';
  is_pro: boolean;
  pro_expires_at: string | null;
  coins: number;
  created_at: string;
}

export interface DbGameRecord {
  id: string;
  user_id: string;
  difficulty: string;
  seed: number | null;
  result: 'won' | 'lost';
  time_ms: number;
  accuracy: number | null;
  played_at: string;
}

export interface DbDailyResult {
  id: string;
  user_id: string;
  date: string;
  time_ms: number;
  accuracy: number | null;
  finished_at: string;
}

export async function upsertProfile(profile: Partial<DbProfile> & { id: string }): Promise<void> {
  const sb = await getSupabase();
  if (!sb) return;
  await sb.from('profiles').upsert(profile, { onConflict: 'id' });
}

export async function saveGameToDb(record: DbGameRecord): Promise<void> {
  const sb = await getSupabase();
  if (!sb) return;
  await sb.from('game_history').insert(record);
}

export async function fetchLeaderboard(difficulty: string, limit = 20): Promise<DbGameRecord[]> {
  const sb = await getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from('game_history')
    .select('*')
    .eq('difficulty', difficulty)
    .eq('result', 'won')
    .order('time_ms', { ascending: true })
    .limit(limit);
  return (data ?? []) as DbGameRecord[];
}

export async function saveDailyResultToDb(result: DbDailyResult): Promise<void> {
  const sb = await getSupabase();
  if (!sb) return;
  await sb.from('daily_results').upsert(result, { onConflict: 'user_id,date' });
}
