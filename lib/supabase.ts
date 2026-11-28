import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ApiError } from "./errors";

let client: SupabaseClient | null = null;

/** Server-only Supabase client (service-role key). Never import this from client components. */
export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new ApiError(500, "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

/** Turns a Supabase error into an ApiError (invalid uuid -> 404). */
export function fail(error: { code?: string; message: string }): never {
  if (error.code === "22P02") throw new ApiError(404, "Not found");
  throw new ApiError(500, `Database error: ${error.message}`);
}
