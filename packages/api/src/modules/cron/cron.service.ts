import { Inject, Injectable, Logger } from '@nestjs/common'
import { TOKENS } from '../../common/tokens'
import { SupabaseService } from '../../lib/supabase.service'

export interface CronRunResult {
  ok: boolean
  job: string
  ranAt: string
  applied?: number
  skipped?: boolean
  note?: string
  error?: string
}

/**
 * Scheduled-job entry points. There is no in-process scheduler (serverless);
 * `/api/cron/*` is called by Vercel Cron and must stay idempotent.
 */
@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name)

  constructor(@Inject(TOKENS.SUPABASE) private readonly supabase: SupabaseService) {}

  /**
   * Applies the one-time 3% late penalty to overdue installments.
   * The RPC locks rows and only penalizes where `penalty_applied_at is null`,
   * so repeated runs are safe (schema lands in Iteration 1/7).
   */
  async runInstallmentPenalties(): Promise<CronRunResult> {
    const ranAt = new Date().toISOString()
    try {
      const { data, error } = await this.supabase.admin.rpc('apply_installment_penalties')
      if (error) {
        // PGRST202 = function not found in the schema cache: job not implemented yet.
        if (error.code === 'PGRST202' || error.code === '42P01') {
          return {
            ok: true,
            job: 'installments',
            ranAt,
            applied: 0,
            skipped: true,
            note: 'apply_installment_penalties RPC is not deployed yet (Iteration 7)',
          }
        }
        throw new Error(error.message)
      }
      const applied = typeof data === 'number' ? data : Number((data as { applied?: number } | null)?.applied ?? 0)
      this.logger.log(`Installment penalties applied: ${applied}`)
      return { ok: true, job: 'installments', ranAt, applied }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.logger.error(`Installment penalty job failed: ${message}`)
      return { ok: false, job: 'installments', ranAt, applied: 0, error: message }
    }
  }
}
