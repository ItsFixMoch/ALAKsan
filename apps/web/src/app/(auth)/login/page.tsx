'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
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

          <p className="auth-eyebrow">Signed in buyers see their prices and delivery</p>

          <h1 className="auth-title">Log in</h1>
          <p className="auth-note">
            New here? Register to build quotations, save your bottles, and claim your free delivery vouchers.
          </p>

          <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <input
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

            <button type="submit" className="btn btn-primary auth-submit">
              Log in
            </button>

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
