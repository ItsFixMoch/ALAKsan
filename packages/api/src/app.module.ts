import { Module } from '@nestjs/common'
import { LibModule } from './lib/lib.module'
import { CronModule } from './modules/cron/cron.module'
import { HealthModule } from './modules/health/health.module'

@Module({
  imports: [LibModule, HealthModule, CronModule],
})
export class AppModule {}
