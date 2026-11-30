import { BadgeCheck, ShieldAlert, Store, Wine } from 'lucide-react'
import Link from 'next/link'

const highlights = [
  {
    icon: Store,
    title: 'Two ways to shop',
    body: 'Curated house inventory from the Admin, plus bottles listed by verified sellers and approved before publishing.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified, 18+ only',
    body: 'Every account passes email verification, a birthdate check, and an ID plus live selfie review before buying or selling.',
  },
  {
    icon: Wine,
    title: 'Multi-seller quotations',
    body: 'Build one quotation from several sellers, pay in full or by installment, and track each approval step.',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-ink">
      <header className="border-b border-ink-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-display text-2xl tracking-wide text-gold">
            ALAK<span className="text-highlight">san</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm text-white/70">
            <Link href="#marketplace" className="hover:text-gold">
              Marketplace
            </Link>
            <Link href="#sell" className="hover:text-gold">
              Sell
            </Link>
            <span className="rounded-full border border-danger px-3 py-1 text-xs font-semibold text-danger">
              18+ only
            </span>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.4em] text-gold">Philippines · Premium spirits</p>
            <h1 className="font-display text-4xl leading-tight md:text-6xl">
              A marketplace built for <span className="text-gold">responsible</span> liquor retail.
            </h1>
            <p className="max-w-xl text-base text-white/70">
              Browse bottles from trusted sellers, request a quotation across multiple stores, and choose full payment or
              installments. Every order is verified, approved, and recorded.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="#marketplace"
                className="rounded-full bg-gold px-7 py-3 text-sm font-semibold text-ink transition hover:bg-gold-soft"
              >
                Browse the marketplace
              </Link>
              <Link
                href="#sell"
                className="rounded-full border border-gold/60 px-7 py-3 text-sm font-semibold text-gold transition hover:border-gold"
              >
                Start selling
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-ink-line bg-ink-soft p-8">
            <div className="flex items-center gap-3 text-danger">
              <ShieldAlert className="h-5 w-5" aria-hidden />
              <p className="text-sm font-semibold uppercase tracking-widest">18+ notice</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              ALAKsan sells alcoholic beverages only to verified adults. Buyers must pass age verification (ID + live
              selfie) and riders check IDs at handover. Drink responsibly.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-6 text-sm">
              <div>
                <dt className="text-white/50">Delivery</dt>
                <dd className="mt-1 text-lg text-gold">₱60 · once per quotation</dd>
              </div>
              <div>
                <dt className="text-white/50">Commission</dt>
                <dd className="mt-1 text-lg text-gold">5% on user listings</dd>
              </div>
              <div>
                <dt className="text-white/50">Installments</dt>
                <dd className="mt-1 text-lg text-gold">3 · 6 · 9 · 12 terms</dd>
              </div>
              <div>
                <dt className="text-white/50">Welcome</dt>
                <dd className="mt-1 text-lg text-gold">10 free delivery vouchers</dd>
              </div>
            </dl>
          </div>
        </section>

        <section id="marketplace" className="border-y border-ink-line bg-ink-soft/60">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="font-display text-2xl text-gold">How ALAKsan works</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {highlights.map(({ icon: Icon, title, body }) => (
                <article key={title} className="rounded-2xl border border-ink-line bg-ink p-6">
                  <Icon className="h-6 w-6 text-highlight" aria-hidden />
                  <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{body}</p>
                </article>
              ))}
            </div>
            <p className="mt-8 text-sm text-white/40">
              Product browsing, cart, and checkout arrive with the inventory and quotation iterations.
            </p>
          </div>
        </section>

        <section id="sell" className="mx-auto max-w-6xl px-6 py-16">
          <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-ink-soft to-ink p-10">
            <h2 className="font-display text-2xl text-gold">Sell your bottles</h2>
            <ol className="mt-6 grid gap-4 text-sm text-white/70 md:grid-cols-4">
              <li className="rounded-xl border border-ink-line p-4">
                <span className="block text-xs uppercase tracking-widest text-gold">01</span>
                Register and pass KYC
              </li>
              <li className="rounded-xl border border-ink-line p-4">
                <span className="block text-xs uppercase tracking-widest text-gold">02</span>
                Add a payout account
              </li>
              <li className="rounded-xl border border-ink-line p-4">
                <span className="block text-xs uppercase tracking-widest text-gold">03</span>
                Submit your listing
              </li>
              <li className="rounded-xl border border-ink-line p-4">
                <span className="block text-xs uppercase tracking-widest text-gold">04</span>
                Get paid after delivery
              </li>
            </ol>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-line px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} ALAKsan. For adults 18 and older. Drink responsibly.</p>
          <p>
            API health: <Link className="text-gold hover:underline" href="/api/health">/api/health</Link>
          </p>
        </div>
      </footer>
    </div>
  )
}
