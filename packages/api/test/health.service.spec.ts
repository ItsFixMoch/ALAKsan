import { ServiceUnavailableException } from '@nestjs/common'
import { HealthService } from '../src/modules/health/health.service'
import type { SupabaseService } from '../src/lib/supabase.service'

/** Minimal stand-in for SupabaseService — health must not need a live database. */
function fakeSupabase(behaviour: 'ok' | 'missing-table'): SupabaseService {
  const builder = {
    select: () => builder,
    limit: async () =>
      behaviour === 'ok'
        ? { error: null, count: 0 }
        : { error: { message: 'relation "public.settings" does not exist' }, count: null },
  }
  return { admin: { from: () => builder } } as unknown as SupabaseService
}

describe('HealthService', () => {
  it('reports ok with the injected Supabase dependency satisfied', () => {
    const service = new HealthService(fakeSupabase('ok'))
    expect(service.getHealth()).toMatchObject({ status: 'ok', service: 'alaksan-api' })
  })

  it('reports the database as reachable when the settings table exists', async () => {
    const service = new HealthService(fakeSupabase('ok'))
    await expect(service.checkDatabase()).resolves.toMatchObject({ status: 'ok', database: 'supabase' })
  })

  it('turns 503 with the reason when the schema is missing', async () => {
    const service = new HealthService(fakeSupabase('missing-table'))
    await expect(service.checkDatabase()).rejects.toBeInstanceOf(ServiceUnavailableException)
  })
})
