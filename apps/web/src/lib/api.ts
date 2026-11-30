const API_URL = process.env.NEXT_PUBLIC_SUPABASE_URL

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  token?: string
  body?: unknown
}

/**
 * Calls the Nest API at `/api/*`, attaching the Supabase access token.
 * The server is the source of truth for prices and totals.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { token, body, headers, ...rest } = options
  const response = await fetch(`/api/${path.replace(/^\/+/, '')}`, {
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let message = `Request failed with ${response.status}`
    try {
      const payload = (await response.json()) as { message?: string | string[] }
      if (payload.message) message = Array.isArray(payload.message) ? payload.message.join(', ') : payload.message
    } catch {
      // keep the status-based message
    }
    throw new ApiError(message, response.status)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export interface ApiHealth {
  status: 'ok'
  service: string
  version: string
  node: string
  time: string
  uptimeSeconds: number
}

export function fetchApiHealth(): Promise<ApiHealth> {
  return apiFetch<ApiHealth>('health')
}

/** Guard against a misconfigured build: the browser client is null without a URL. */
export const isSupabaseConfigured = Boolean(API_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
