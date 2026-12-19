import { createBrowserClient } from '@supabase/ssr'
import { config } from '../config'

export function createBrowserSupabase() {
  return createBrowserClient(config.supabaseUrl, config.supabaseAnonKey)
}
