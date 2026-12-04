import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { TOKENS } from '../tokens'
import type { AuthenticatedRequest, KycStatus, ProfileSummary, Role } from '../types'
import { SupabaseService } from '../../lib/supabase.service'

/**
 * Verifies the `Authorization: Bearer <supabase-access-token>` header with
 * `auth.getUser(token)` and attaches the user + profile role to the request.
 * Apply to every controller: the service-role client bypasses RLS.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(TOKENS.SUPABASE) private readonly supabase: SupabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const header = request.headers.authorization
    if (!header || !header.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedException('Missing bearer token')
    }

    const accessToken = header.slice(7).trim()
    if (!accessToken) throw new UnauthorizedException('Missing bearer token')

    const { data, error } = await (this.supabase.admin.auth as any).getUser(accessToken)
    if (error || !data.user) throw new UnauthorizedException('Invalid or expired token')

    const { data: profile, error: profileError } = await this.supabase.admin
      .from('profiles')
      .select('id, full_name, role, kyc_status, birthdate')
      .eq('id', data.user.id)
      .maybeSingle<ProfileSummary>()

    if (profileError) throw new UnauthorizedException('Unable to load profile')

    request.user = {
      id: data.user.id,
      email: data.user.email ?? null,
      accessToken,
      role: (profile?.role ?? 'user') as Role,
      kycStatus: (profile?.kyc_status ?? 'none') as KycStatus,
      profile: profile ?? null,
    }
    return true
  }
}
