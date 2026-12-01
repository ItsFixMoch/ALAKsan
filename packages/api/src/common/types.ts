import type { Request } from 'express'

export type Role = 'user' | 'admin'
export type KycStatus = 'none' | 'pending' | 'approved' | 'rejected'

export interface ProfileSummary {
  id: string
  full_name: string | null
  role: Role
  kyc_status: KycStatus
  birthdate: string | null
}

export interface AuthenticatedUser {
  id: string
  email: string | null
  accessToken: string
  role: Role
  kycStatus: KycStatus
  profile: ProfileSummary | null
}

/** Request shape after AuthGuard has run. */
export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser
}
