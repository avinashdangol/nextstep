"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when the site was built with Supabase settings. Without them, the app runs in device-only mode. */
export const supabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!client) client = createClient(url!, anonKey!, { auth: { persistSession: true, detectSessionInUrl: true } });
  return client;
}

export const advisorEndpoint = url ? `${url}/functions/v1/advisor` : null;
