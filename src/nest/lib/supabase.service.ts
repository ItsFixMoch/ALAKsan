import { Injectable } from '@nestjs/common'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from './env'

/**
 * Supabase access for the server.
 *
 * - `admin` uses the service-role key and BYPASSES RLS. Every controller that
 *   uses it must be guarded and must verify ownership itself (context.md 4.4).
 * - `forAccessToken` scopes a client to a single user's access token.
 *
 * Clients are created lazily so the API can boot (e.g. /api/health) without
 * Supabase credentials configured.
 */
@Injectable()
export class SupabaseService {
  private adminClient: SupabaseClient | undefined
  private anonClient: SupabaseClient | undefined

  get admin(): SupabaseClient {
    if (this.adminClient) return this.adminClient
    const url = env.supabaseUrl
    const serviceRoleKey = env.supabaseServiceRoleKey
    if (!url || !serviceRoleKey) {
      throw new Error('Supabase is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    }
    this.adminClient = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    return this.adminClient
  }

  get anon(): SupabaseClient {
    if (this.anonClient) return this.anonClient
    const url = env.supabaseUrl
    const anonKey = env.supabaseAnonKey
    if (!url || !anonKey) {
      throw new Error('Supabase is not configured: set SUPABASE_URL and SUPABASE_ANON_KEY')
    }
    this.anonClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    return this.anonClient
  }

  /** Per-request client scoped by the caller's access token (RLS applies). */
  forAccessToken(accessToken: string): SupabaseClient {
    if (!accessToken) throw new Error('accessToken is required')
    const url = env.supabaseUrl
    const anonKey = env.supabaseAnonKey
    if (!url || !anonKey) {
      throw new Error('Supabase is not configured: set SUPABASE_URL and SUPABASE_ANON_KEY')
    }
    return createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }

  isConfigured(): boolean {
    return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey)
  }
}
