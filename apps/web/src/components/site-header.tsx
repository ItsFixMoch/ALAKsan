'use client'

import { Menu, Search, User, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CartButton } from './cart-button'
import { useStore } from './store-provider'

const links = [
  { href: '/#swipe', label: 'Swipe' },
  { href: '/#shelf', label: 'Shop' },
  { href: '/#terms', label: 'Pay and sell' },
  { href: '/#age', label: '18+ policy' },
]

export function SiteHeader() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const { query, setQuery } = useStore()

  // Escape and focus trap for both the mobile nav and the auth side panel.
  useEffect(() => {
    if (!sheetOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheetOpen])

  const jumpToShelf = () => {
    setSheetOpen(false)
    document.getElementById('shelf')?.scrollIntoView({ block: 'start' })
  }

  return (
    <header className="masthead">
      <div className="topbar">
        <div className="shell topbar-inner">
          <p>
            <span className="topbar-dot" aria-hidden /> Free delivery on your first quotation
          </p>
        </div>
      </div>

      <div className="shell masthead-row">
        <Link href="/" className="wordmark" aria-label="ALAKsan home">
          <span>
            <strong>ALAK</strong>
            <span className="wordmark-tail">san</span>
          </span>
          <span className="seal-18" aria-label="18 and over">
            18+
          </span>
        </Link>

        <form
          className="search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            jumpToShelf()
          }}
        >
          <Search size={17} className="search-icon" aria-hidden />
          <label className="sr-only" htmlFor="shelf-search">
            Search the shelf
          </label>
          <input
            id="shelf-search"
            type="search"
            value={query}
            placeholder="Search whisky, gin, rum, wine…"
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="masthead-tools">
          <Link href="/#terms" className="sell-link">
            Sell a bottle
          </Link>
          <CartButton />
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-expanded={sheetOpen}
            aria-controls="mobile-nav"
            aria-label={sheetOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setSheetOpen((value) => !value)}
          >
            {sheetOpen ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
          </button>
        </div>
      </div>

      <nav className="shell masthead-nav" aria-label="Main">
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="nav-link">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {sheetOpen ? (
        <aside
          id="mobile-nav"
          className="shell mobile-nav"
          aria-label="Account and menu"
          role="region"
        >
          <div className="mobile-nav-head">
            <span className="mobile-nav-title">Menu</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close menu"
              onClick={() => setSheetOpen(false)}
            >
              <X size={18} aria-hidden />
            </button>
          </div>

          <nav className="mobile-nav-links" aria-label="Main">
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={() => setSheetOpen(false)}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mobile-nav-divider" />

          <nav className="mobile-nav-links" aria-label="Account">
            <p className="mobile-nav-section">Your account</p>
            <ul>
              <li>
                <Link href="/login" className="mobile-nav-action" onClick={() => setSheetOpen(false)}>
                  <User size={16} aria-hidden />
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="mobile-nav-action mobile-nav-action--primary" onClick={() => setSheetOpen(false)}>
                  Register
                </Link>
              </li>
            </ul>
          </nav>
        </aside>
      ) : null}
    </header>
  )
}
