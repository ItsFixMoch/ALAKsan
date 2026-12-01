import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'
import type { AuthenticatedRequest } from '../types'

/** Must run after AuthGuard. Allows only `profiles.role = 'admin'`. */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    if (!request.user) throw new ForbiddenException('Authentication required')
    if (request.user.role !== 'admin') throw new ForbiddenException('Admin access required')
    return true
  }
}
