import { getSupabaseClient } from "../lib/supabase.js";

export async function findAll() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("categories")
    .select("id, name")
    .order("name");

  if (error) {
    const apiError = new Error("Không thể tải danh mục.");
    apiError.cause = error;
    throw apiError;
  }
  return data;
}
