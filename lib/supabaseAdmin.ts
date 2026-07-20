import { createClient } from "@supabase/supabase-js";

// Server-only client using the service_role key. Never import this from a
// "use client" component — the key must not reach the browser bundle.
export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
