import { Controller, Get, Inject, Post, UseGuards } from '@nestjs/common'
import { CronSecretGuard } from '../../common/guards/cron-secret.guard'
import type { CronRunResult } from './cron.service'
import { CronService } from './cron.service'

/**
 * Called by Vercel Cron (apps/web/vercel.json). Protected by CRON_SECRET.
 * GET is what Vercel sends; POST is accepted for manual triggers.
 */
@Controller('cron')
@UseGuards(CronSecretGuard)
export class CronController {
  constructor(@Inject(CronService) private readonly cron: CronService) {}

  @Get('installments')
  runInstallments(): Promise<CronRunResult> {
    return this.cron.runInstallmentPenalties()
  }

  @Post('installments')
  runInstallmentsManually(): Promise<CronRunResult> {
    return this.cron.runInstallmentPenalties()
  }
}
