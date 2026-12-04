import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common'
import { TOKENS } from '../../common/tokens'
import { SupabaseService } from '../../lib/supabase.service'

export interface HealthResponse {
  status: 'ok'
  service: 'alaksan-api'
  version: string
  node: string
  time: string
  uptimeSeconds: number
}

export interface DatabaseHealthResponse {
  status: 'ok'
  database: 'supabase'
  latencyMs: number
}

@Injectable()
export class HealthService {
  constructor(@Inject(TOKENS.SUPABASE) private readonly supabase: SupabaseService) {}

  /** Injected-service health check — proves Nest DI works inside Next (Iteration 0 spike). */
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: 'alaksan-api',
      version: process.env.npm_package_version ?? '0.1.0',
      node: process.version,
      time: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
    }
  }

  /** Confirms Supabase is reachable and the starter schema (settings) is applied. */
  async checkDatabase(): Promise<DatabaseHealthResponse> {
    const startedAt = Date.now()
    try {
      const { error } = await this.supabase.admin.from('settings').select('key', { head: true, count: 'exact' }).limit(1)
      if (error) throw new Error(error.message)
      return { status: 'ok', database: 'supabase', latencyMs: Date.now() - startedAt }
    } catch (error) {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'supabase',
        latencyMs: Date.now() - startedAt,
        message: error instanceof Error ? error.message : String(error),
      })
    }
  }
}
