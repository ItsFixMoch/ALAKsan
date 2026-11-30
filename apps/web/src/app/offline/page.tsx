import Link from 'next/link'

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-gold">ALAKsan</p>
      <h1 className="font-display text-3xl">You are offline</h1>
      <p className="max-w-md text-sm text-white/70">
        Browsing cached products, your cart, and saved quotations still work. Quotations, orders, payments, and
        verification need a connection.
      </p>
      <Link href="/" className="rounded-full bg-gold px-6 py-2 text-sm font-semibold text-ink">
        Try again
      </Link>
    </main>
  )
}
