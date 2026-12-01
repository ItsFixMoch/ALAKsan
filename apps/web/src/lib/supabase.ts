import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Browser Supabase client: auth, direct Storage uploads, and RLS-protected reads.
 * Never import the service-role key here.
 */
let browserClient: SupabaseClient | undefined

export function getSupabaseBrowserClient(): SupabaseClient {
  if (browserClient) return browserClient

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error('Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }

  browserClient = createClient(url, anonKey)
  return browserClient
}
