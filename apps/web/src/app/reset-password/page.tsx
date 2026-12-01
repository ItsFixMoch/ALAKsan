'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null)

  function validEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!validEmail(email)) {
      setMessage({ type: 'error', text: 'Enter a valid email address.' })
      return
    }

    setSubmitting(true)
    setMessage(null)
    setTimeout(() => {
      setSubmitting(false)
      setMessage({
        type: 'info',
        text: 'Not wired yet — this demo shows the flow. A real reset link will be emailed when the auth API lands.',
      })
    }, 1200)
  }

  return (
    <main id="main" className="storefront">
      <div className="shell">
        <div className="auth-card">
          <Link href="/" className="wordmark" aria-label="ALAKsan home">
            <span>
              <strong>ALAK</strong>
              <span className="wordmark-tail">san</span>
            </span>
          </Link>

          <p className="auth-eyebrow">We will email you a reset link</p>

          <h1 className="auth-title">Reset password</h1>
          <p className="auth-note">
            Enter the email on your account and we will send a one-time link to choose a new password.
          </p>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <label className="auth-field">
              <span>Email</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? <><Loader2 size={16} aria-hidden /> Sending link…</> : 'Send reset link'}
            </button>

            {message ? (
              <p className={`auth-msg auth-msg--${message.type}`} role="status">
                {message.text}
              </p>
            ) : null}
          </form>

          <p className="auth-switch">
            <Link href="/login" className="link-button">
              Back to log in
            </Link>
          </p>

          <p className="auth-legal">
            Don’t see the email? Check your spam folder. ALAKsan is 18+ only and uses your email to verify
            your account.
          </p>
        </div>
      </div>
    </main>
  )
}
