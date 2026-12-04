/**
 * DI tokens. Controllers and services inject by explicit token so that Nest
 * dependency injection does not depend on emitted decorator metadata — Next's
 * SWC compiler is not guaranteed to emit it (context.md OPEN item 7).
 */
export const TOKENS = {
  SUPABASE: 'ALAKSAN_SUPABASE_SERVICE',
  MAILER: 'ALAKSAN_MAILER',
} as const

export type TokenName = (typeof TOKENS)[keyof typeof TOKENS]
