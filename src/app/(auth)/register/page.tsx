'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null)

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const name = (form.elements.namedItem('name') as HTMLInputElement).value.trim()
    const email = (form.elements.namedItem('email') as HTMLInputElement).value.trim()
    const password = (form.elements.namedItem('password') as HTMLInputElement).value
    const birthdate = (form.elements.namedItem('birthdate') as HTMLInputElement).value
    const age = Math.floor(
      (new Date().getTime() - new Date(birthdate + 'T00:00:00').getTime()) / 31556952000,
    )

    if (!name) {
      setMessage({ type: 'error', text: 'Enter your full name.' })
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage({ type: 'error', text: 'Enter a valid email address.' })
      return
    }
    if (!password || password.length < 8) {
      setMessage({ type: 'error', text: 'Choose a password of at least 8 characters.' })
      return
    }
    if (!birthdate || age < 18) {
      setMessage({ type: 'error', text: 'You must be at least 18 years old to register.' })
      return
    }

    setSubmitting(true)
    setMessage(null)
    setTimeout(() => {
      setSubmitting(false)
      setMessage({
        type: 'info',
        text: 'Not wired yet — this demo shows the form flow. Register will call the auth API when it lands.',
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

          <p className="auth-eyebrow">One account, both buying and selling</p>

          <h1 className="auth-title">Register</h1>
          <p className="auth-note">
            Bring your own bottles to the shelf too. Accounts must be 18 or older before buying or selling.
          </p>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            <label className="auth-field">
              <span>Full name</span>
              <input name="name" type="text" autoComplete="name" placeholder="Maria Dela Cruz" required />
            </label>

            <label className="auth-field">
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Choose a strong password"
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

            <label className="auth-field">
              <span>Birthdate</span>
              <input name="birthdate" type="date" autoComplete="bday" required />
            </label>

            <p className="auth-18">
              You must be at least 18 years old to use this site. We verify age later with an ID and a
              quick selfie check.
            </p>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? <><Loader2 size={16} aria-hidden /> Creating account…</> : 'Create account'}
            </button>

            {message ? (
              <p className={`auth-msg auth-msg--${message.type}`} role="status">
                {message.text}
              </p>
            ) : null}
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link href="/login" className="link-button">
              Log in
            </Link>
          </p>

          <p className="auth-legal">
            By registering you agree to the{' '}
            <Link href="/terms" className="link-button">Terms</Link> and{' '}
            <Link href="/privacy" className="link-button">Privacy Notice</Link>. ALAKsan is 18+ only.
          </p>
        </div>
      </div>
    </main>
  )
}
