'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)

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

          <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
            <label className="auth-field">
              <span>Full name</span>
              <input type="text" autoComplete="name" placeholder="Maria Dela Cruz" required />
            </label>

            <label className="auth-field">
              <span>Email</span>
              <input type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <input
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
              <input type="date" autoComplete="bday" required />
            </label>

            <p className="auth-18">
              You must be at least 18 years old to use this site. We verify age later with an ID and a
              quick selfie check.
            </p>

            <button type="submit" className="btn btn-primary auth-submit">
              Create account
            </button>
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
