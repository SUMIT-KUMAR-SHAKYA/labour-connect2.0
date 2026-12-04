import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Supabase Browser Client
 * Use this exported client for Auth, Database queries, and Storage inside Client Components.
 * It automatically syncs auth state with cookies so the server middleware can read them.
 */
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
