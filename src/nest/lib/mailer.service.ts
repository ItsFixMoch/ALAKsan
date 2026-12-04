import { Injectable, Logger } from '@nestjs/common'
import nodemailer, { type Transporter } from 'nodemailer'
import { env } from './env'

export interface MailAttachment {
  filename: string
  content: Buffer | string
  contentType?: string
}

export interface MailMessage {
  to: string
  subject: string
  html: string
  text?: string
  attachments?: MailAttachment[]
}

export interface MailResult {
  ok: boolean
  skipped: boolean
  messageId?: string
  error?: string
}

/**
 * Gmail SMTP transport (dedicated account + App Password, port 465/SSL).
 * Without SMTP credentials it logs and reports `skipped` instead of throwing,
 * so local work does not fail when email is unconfigured.
 * Every successful/failed send should be persisted to `email_logs` (Iteration 1).
 */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name)
  private transporter: Transporter | undefined

  isConfigured(): boolean {
    return Boolean(env.smtp.user && env.smtp.pass)
  }

  private getTransport(): Transporter {
    if (this.transporter) return this.transporter
    const { host, port, secure, user, pass } = env.smtp
    if (!user || !pass) throw new Error('SMTP is not configured: set SMTP_USER and SMTP_PASS')
    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    })
    return this.transporter
  }

  async send(message: MailMessage): Promise<MailResult> {
    if (!this.isConfigured()) {
      this.logger.warn(`SMTP not configured; skipped email "${message.subject}" to ${message.to}`)
      return { ok: false, skipped: true, error: 'SMTP is not configured' }
    }

    try {
      const info = await this.getTransport().sendMail({
        from: env.smtp.from,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
        attachments: message.attachments,
      })
      return { ok: true, skipped: false, messageId: info.messageId }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      this.logger.error(`Email "${message.subject}" to ${message.to} failed: ${reason}`)
      return { ok: false, skipped: false, error: reason }
    }
  }
}
