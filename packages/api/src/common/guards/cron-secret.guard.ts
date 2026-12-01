import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common'
import type { Request } from 'express'
import { env } from '../../lib/env'

/**
 * Protects `/api/cron/*`. Vercel Cron calls the route with
 * `Authorization: Bearer <CRON_SECRET>`.
 *
 * Outside production a missing CRON_SECRET allows local calls (so the endpoint
 * can be exercised in dev); in production a missing secret refuses the request.
 */
@Injectable()
export class CronSecretGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>()
    const expected = env.cronSecret

    if (!expected) {
      if (env.isProduction) throw new ServiceUnavailableException('CRON_SECRET is not configured')
      return true
    }

    const header = request.headers.authorization ?? ''
    const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : ''
    if (token !== expected) throw new UnauthorizedException('Invalid cron secret')
    return true
  }
}
