import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ALAKsan — Premium Liquor Marketplace',
  description:
    'ALAKsan connects verified buyers with trusted liquor sellers across the Philippines. 18+ only. Drink responsibly.',
  applicationName: 'ALAKsan',
  appleWebApp: {
    capable: true,
    title: 'ALAKsan',
    statusBarStyle: 'black-translucent',
  },
}

export const viewport: Viewport = {
  themeColor: '#d4af37',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink text-[#f5f2ea]">{children}</body>
    </html>
  )
}
