import Link from 'next/link'

const columns = [
  {
    heading: 'Shop',
    links: [
      { href: '/#swipe', label: 'Swipe deck' },
      { href: '/#shelf', label: 'The shelf' },
      { href: '/#terms', label: 'Payment and terms' },
    ],
  },
  {
    heading: 'Service',
    links: [
      { href: '/#age', label: 'Age policy' },
      { href: '/offline', label: 'Offline mode' },
      { href: '/api/health', label: 'API status' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <p className="wordmark">
              <span>
                <strong>ALAK</strong>
                <span className="wordmark-tail">san</span>
              </span>
            </p>
            <p className="footer-note">
              A liquor marketplace for verified adults in the Philippines. One account buys and sells; every listing is
              reviewed before it reaches the shelf.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.heading}>
              <p className="footer-heading">{column.heading}</p>
              <ul className="footer-links">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="footer-legal">
          © {new Date().getFullYear()} ALAKsan. Selling alcohol to minors is prohibited. Buyers must be 18 or older and
          pass verification; riders check ID at handover. Drink responsibly.
        </p>
      </div>
    </footer>
  )
}
