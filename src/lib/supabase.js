import { createClient } from "@supabase/supabase-js";

let client;

export function getSupabaseClient() {
  if (client) {
    return client;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    const error = new Error(
      "Chưa cấu hình SUPABASE_URL và SUPABASE_SECRET_KEY trong file .env.",
    );
    error.status = 503;
    throw error;
  }

  client = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return client;
}
