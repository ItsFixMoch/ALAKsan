'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null)

  function validEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim()
    const password = (form.elements.namedItem('password') as HTMLInputElement).value

    if (!validEmail(email)) {
      setMessage({ type: 'error', text: 'Enter a valid email address.' })
      return
    }
    if (!password) {
      setMessage({ type: 'error', text: 'Enter your password.' })
      return
    }
    if (password.length < 8) {
      setMessage({ type: 'error', text: 'Password must be at least 8 characters.' })
      return
    }

    setSubmitting(true)
    setMessage(null)
    setTimeout(() => {
      setSubmitting(false)
      setMessage({
        type: 'info',
        text: 'Not wired yet — this demo shows the form flow. Log in will call the auth API when it lands.',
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

          <p className="auth-eyebrow">Signed in buyers see their prices and delivery</p>

          <h1 className="auth-title">Log in</h1>
          <p className="auth-note">
            New here? Register to build quotations, save your bottles, and claim your free delivery vouchers.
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
                aria-invalid={message?.type === 'error' && !validEmail((document.querySelector('input[name="email"]') as HTMLInputElement)?.value ?? '') ? true : undefined}
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Your password"
                  required
                />
                <button
                  type="button"
                  className="auth-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? <><Loader2 size={16} aria-hidden /> Signing in…</> : 'Log in'}
            </button>

            {message ? (
              <p className={`auth-msg auth-msg--${message.type}`} role="status">
                {message.text}
              </p>
            ) : null}

            <p className="auth-forgot">
              <Link href="/reset-password" className="link-button">
                Lost your password?
              </Link>
            </p>
          </form>

          <p className="auth-switch">
            No account yet?{' '}
            <Link href="/register" className="link-button">
              Register
            </Link>
          </p>

          <p className="auth-legal">
            ALAKsan is for customers 18 and over. By using this site you agree to the{' '}
            <Link href="/terms" className="link-button">Terms</Link> and{' '}
            <Link href="/privacy" className="link-button">Privacy Notice</Link>.
          </p>
        </div>
      </div>
    </main>
  )
}
