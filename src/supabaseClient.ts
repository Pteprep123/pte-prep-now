/**
 * Supabase browser client (anon key). Row Level Security must protect data.
 * Env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY in `.env.local`
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }) : null

export function isSupabaseConfigured(): boolean {
  return supabase !== null
}
