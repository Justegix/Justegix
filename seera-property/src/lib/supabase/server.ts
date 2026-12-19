import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { config } from '../config'

/** Supabase client bound to the visitor's auth cookies (admin pages, server actions). */
export async function createServerSupabase() {
  const store = await cookies()
  return createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // called from a Server Component: cookies are refreshed by middleware instead
        }
      },
    },
  })
}
