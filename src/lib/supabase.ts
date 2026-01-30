import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

const hasValidConfig = supabaseUrl.length > 0 && supabaseAnonKey.length > 0 && !supabaseUrl.includes('your-project')

if (!hasValidConfig) {
  console.warn(
    'Supabase env missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env (local) or Vercel → Settings → Environment Variables, then redeploy.'
  )
}

export const supabase: SupabaseClient = createClient(
  hasValidConfig ? supabaseUrl : 'https://placeholder.supabase.co',
  hasValidConfig ? supabaseAnonKey : 'placeholder-key'
)
