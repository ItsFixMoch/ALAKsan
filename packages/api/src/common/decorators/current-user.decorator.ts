import { createParamDecorator, type ExecutionContext, UnauthorizedException } from '@nestjs/common'
import type { AuthenticatedRequest, AuthenticatedUser } from '../types'

/** `@CurrentUser() user: AuthenticatedUser` — requires AuthGuard on the controller. */
export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): AuthenticatedUser => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
  if (!request.user) throw new UnauthorizedException('No authenticated user on request')
  return request.user
})
