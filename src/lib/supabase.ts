import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigurationError =
  !supabaseUrl || !supabaseAnonKey
    ? 'Configurá VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para habilitar el acceso.'
    : null

let client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient {
  if (supabaseConfigurationError) throw new Error(supabaseConfigurationError)
  client ??= createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })
  return client
}
