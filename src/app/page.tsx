import { PromoCarousel } from '@/components/promo-carousel'
import { ProductShelf } from '@/components/product-shelf'
import { SwipeDeck } from '@/components/swipe-deck'

export default function HomePage() {
  return (
    <main id="main">
      <div className="shell storefront">
        <PromoCarousel />

        <section id="swipe" className="band band-body">
          <div className="shell">
            <SwipeDeck />
          </div>
        </section>

        <section id="shelf" className="band band-body">
          <div className="shell">
            <ProductShelf />
          </div>
        </section>
      </div>
    </main>
  )
}
