import Link from 'next/link'

export const metadata = {
  title: 'Privacy Notice',
  description: 'Privacy notice for ALAKsan — currently a placeholder.',
}

export default function PrivacyPage() {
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

          <p className="auth-eyebrow">Legal</p>
          <h1 className="auth-title">Privacy notice</h1>
          <p className="auth-note">
            This page is a placeholder. The full privacy notice covering account data, quotation data, and how
            we verify age and identity will be published here before launch.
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
