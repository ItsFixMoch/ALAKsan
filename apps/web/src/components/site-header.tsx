'use client'

import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const links = [
  { href: '/#quotation', label: 'The quotation' },
  { href: '/#how', label: 'How it works' },
  { href: '/#pay', label: 'Payment' },
  { href: '/#sell', label: 'Sell' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  // Escape closes the sheet, and the page never scrolls behind it.
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="site-header">
      <div className="shell site-header-inner">
        <Link href="/" className="wordmark" aria-label="ALAKsan home">
          <span>
            <strong>ALAK</strong>
            <span className="wordmark-tail">san</span>
          </span>
          <span className="seal-18" aria-label="18 and over">
            18+
          </span>
        </Link>

        <nav className="nav-desktop" aria-label="Main">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
          <Link href="/#quotation" className="btn btn-primary">
            Get a quotation
          </Link>
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>

      {open ? (
        <div className="shell">
          <nav id="mobile-nav" className="mobile-nav" aria-label="Main">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link
              href="/#quotation"
              className="btn btn-primary mt-4 w-full"
              onClick={() => setOpen(false)}
            >
              Get a quotation
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
