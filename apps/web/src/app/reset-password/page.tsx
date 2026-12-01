'use client'

import Link from 'next/link'

export default function ResetPasswordPage() {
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

          <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
            <label className="auth-field">
              <span>Email</span>
              <input type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>

            <button type="submit" className="btn btn-primary auth-submit">
              Send reset link
            </button>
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
