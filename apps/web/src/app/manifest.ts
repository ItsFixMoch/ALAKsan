import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ALAKsan — Premium Liquor Marketplace',
    short_name: 'ALAKsan',
    description:
      'Buy and sell liquor from verified sellers across the Philippines. 18+ only. Drink responsibly.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0a0a0a',
    theme_color: '#d4af37',
    lang: 'en-PH',
    // TODO(Iteration 0/9): export PNG 192/512/maskable icons from this SVG.
    icons: [
      { src: '/logo.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/logo.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
    ],
  }
}
