import { Controller, Get, Inject } from '@nestjs/common'
import type { DatabaseHealthResponse, HealthResponse } from './health.service'
import { HealthService } from './health.service'

/** Public endpoints: `/api/health` and `/api/health/db`. */
@Controller('health')
export class HealthController {
  constructor(@Inject(HealthService) private readonly health: HealthService) {}

  @Get()
  getHealth(): HealthResponse {
    return this.health.getHealth()
  }

  @Get('db')
  getDatabaseHealth(): Promise<DatabaseHealthResponse> {
    return this.health.checkDatabase()
  }
}
