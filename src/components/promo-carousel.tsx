'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

const slides = [
  {
    image: '/products/banner.jpg',
    eyebrow: 'Shelf of the week',
    title: 'One basket. Every store answers.',
    note: 'Build a quotation from house stock and verified sellers. Each seller answers for their own bottles.',
    cta: 'Shop the shelf',
    href: '#shelf',
  },
  {
    image: '/products/beer.jpg',
    eyebrow: 'Barkada bundle',
    title: 'Six cold ones, ₱420.',
    note: 'Pilsen six packs from house inventory. Add what you want and delivery is charged once across the whole basket.',
    cta: 'Add a six pack',
    href: '#shelf',
  },
  {
    image: '/products/wine.jpg',
    eyebrow: 'New arrival',
    title: 'Tempranillo, 2021.',
    note: 'Dark cherry and tobacco, soft tannins. One store, one crate, ready this week.',
    cta: 'See the bottle',
    href: '#shelf',
  },
]

export function PromoCarousel() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const goTo = (index: number) => {
    const track = trackRef.current
    const slide = track?.children[index] as HTMLElement | undefined
    if (!track || !slide) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: reduced ? 'auto' : 'smooth' })
    setActive(index)
  }

  // Keep the dots honest when the banner is swiped by hand.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const onScroll = () => {
      const center = track.scrollLeft + track.clientWidth / 2
      let nearest = 0
      let distance = Number.POSITIVE_INFINITY
      Array.from(track.children).forEach((child, index) => {
        const element = child as HTMLElement
        const middle = element.offsetLeft - track.offsetLeft + element.clientWidth / 2
        const gap = Math.abs(middle - center)
        if (gap < distance) {
          distance = gap
          nearest = index
        }
      })
      setActive(nearest)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="promo" aria-roledescription="carousel" aria-label="Promotions">
      <div className="promo-track" ref={trackRef}>
        {slides.map((slide, index) => (
          <article
            className="promo-slide"
            key={slide.title}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
          >
            <Image src={slide.image} alt="" fill priority={index === 0} sizes="(min-width: 64rem) 74rem, 100vw" className="promo-media" />
            <div className="promo-shade" aria-hidden />
            <div className="promo-copy">
              <p className="promo-eyebrow">{slide.eyebrow}</p>
              <h2 className="promo-title">{slide.title}</h2>
              <p className="promo-note">{slide.note}</p>
              <Link href={slide.href} className="btn btn-primary promo-cta">
                {slide.cta}
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="promo-controls">
        <div className="promo-dots">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              className="promo-dot"
              aria-label={`Show promotion ${index + 1}`}
              aria-current={active === index}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
        <div className="promo-nav">
          <button type="button" className="icon-btn" aria-label="Previous promotion" onClick={() => goTo(Math.max(0, active - 1))}>
            <ChevronLeft size={18} aria-hidden />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next promotion"
            onClick={() => goTo(Math.min(slides.length - 1, active + 1))}
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}
