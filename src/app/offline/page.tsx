import Link from 'next/link'

export const metadata = { title: 'Offline' }

export default function OfflinePage() {
  return (
    <main id="main" className="shell offline-page">
      <p className="eyebrow">No connection</p>
      <h1 className="section-title">The shelf is offline.</h1>
      <p className="offline-copy">
        Pages you already opened still work, including your cart and saved drafts. Quotations, purchase requests,
        payments and verification need a connection.
      </p>
      <div className="hero-actions">
        <Link href="/" className="btn btn-primary">
          Reload the marketplace
        </Link>
        <Link href="/offline" className="btn btn-outline">
          Check again
        </Link>
      </div>
    </main>
  )
}
