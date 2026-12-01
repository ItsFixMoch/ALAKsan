/** Reads env vars from the server process. Never import this from client code. */

function read(name: string): string | undefined {
  const value = process.env[name]
  return value && value.trim().length > 0 ? value.trim() : undefined
}

export const env = {
  get appUrl(): string {
    return read('APP_URL') ?? 'http://localhost:3000'
  },
  get supabaseUrl(): string | undefined {
    return read('SUPABASE_URL') ?? read('NEXT_PUBLIC_SUPABASE_URL')
  },
  get supabaseAnonKey(): string | undefined {
    return read('SUPABASE_ANON_KEY') ?? read('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  },
  get supabaseServiceRoleKey(): string | undefined {
    return read('SUPABASE_SERVICE_ROLE_KEY')
  },
  get cronSecret(): string | undefined {
    return read('CRON_SECRET')
  },
  get smtp(): {
    host: string
    port: number
    secure: boolean
    user: string | undefined
    pass: string | undefined
    from: string
  } {
    const port = Number(read('SMTP_PORT') ?? 465)
    return {
      host: read('SMTP_HOST') ?? 'smtp.gmail.com',
      port,
      secure: port === 465,
      user: read('SMTP_USER'),
      pass: read('SMTP_PASS'),
      from: read('SMTP_FROM') ?? read('SMTP_USER') ?? 'no-reply@alaksan.local',
    }
  },
  get vapid(): { publicKey: string | undefined; privateKey: string | undefined; subject: string } {
    return {
      publicKey: read('VAPID_PUBLIC_KEY'),
      privateKey: read('VAPID_PRIVATE_KEY'),
      subject: read('VAPID_SUBJECT') ?? 'mailto:no-reply@alaksan.local',
    }
  },
  get isProduction(): boolean {
    return process.env.NODE_ENV === 'production'
  },
}
