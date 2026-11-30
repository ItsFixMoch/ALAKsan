import Link from 'next/link'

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
              A liquor marketplace for verified adults in the Philippines. Buyers and sellers use one account; every
              listing is approved before it reaches the shelf.
            </p>
          </div>

          <div>
            <p className="footer-heading">On this page</p>
            <ul className="footer-links">
              <li>
                <Link href="/#quotation">The quotation</Link>
              </li>
              <li>
                <Link href="/#how">How it works</Link>
              </li>
              <li>
                <Link href="/#pay">Payment and terms</Link>
              </li>
              <li>
                <Link href="/#sell">Selling</Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="footer-heading">Service</p>
            <ul className="footer-links">
              <li>
                <Link href="/offline">Offline mode</Link>
              </li>
              <li>
                <a href="/api/health">API status</a>
              </li>
              <li>
                <Link href="/#age">Age policy</Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="footer-legal">
          © {new Date().getFullYear()} ALAKsan. Selling alcohol to minors is prohibited. Buyers must be 18 or older and
          pass verification; riders check ID at handover. Drink responsibly.
        </p>
      </div>
    </footer>
  )
}
