'use client'

import { formatPeso } from '@alaksan/shared'
import { RotateCcw, ShoppingBag, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { swipeDeck } from '@/data/products'
import { useStore } from './store-provider'

const THRESHOLD = 92
const EXIT_MS = 240

type Direction = 'left' | 'right'

export function SwipeDeck() {
  const { addToCart } = useStore()
  const [index, setIndex] = useState(0)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [leaving, setLeaving] = useState<Direction | null>(null)
  const [message, setMessage] = useState('')
  const start = useRef<{ x: number; y: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const current = swipeDeck[index]
  const next = swipeDeck[index + 1]
  const third = swipeDeck[index + 2]
  const done = index >= swipeDeck.length

  function decide(direction: Direction) {
    if (!current || leaving) return
    setLeaving(direction)
    if (direction === 'right') {
      addToCart(current)
      setMessage(`Added ${current.name} to your basket.`)
    } else {
      setMessage(`Skipped ${current.name}.`)
    }
    timer.current = setTimeout(() => {
      setIndex((value) => value + 1)
      setOffset({ x: 0, y: 0 })
      setLeaving(null)
    }, EXIT_MS)
  }

  function reset() {
    if (timer.current) clearTimeout(timer.current)
    setIndex(0)
    setOffset({ x: 0, y: 0 })
    setLeaving(null)
    setMessage('Deck restarted.')
  }

  const activeStyle = leaving
    ? {
        transform: `translateX(${leaving === 'right' ? 120 : -120}%) rotate(${leaving === 'right' ? 16 : -16}deg)`,
        opacity: 0,
        transition: `transform ${EXIT_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${EXIT_MS}ms linear`,
      }
    : {
        transform: `translate(${offset.x}px, ${offset.y * 0.3}px) rotate(${offset.x / 24}deg)`,
        transition: start.current ? 'none' : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
      }

  return (
    <div className="deck-layout">
      <div className="deck-copy">
        <p className="eyebrow">Swipe to sip</p>
        <h2 className="section-title">Right adds it. Left forgets it.</h2>
        <p className="section-note">
          One bottle at a time, picked for how you shop. Swipe right — or press the cart button — to drop it in the
          basket. Swipe left to move on. Arrow keys work too.
        </p>
        <dl className="deck-stats">
          <div>
            <dt>In this deck</dt>
            <dd>{swipeDeck.length} bottles</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>₱60, once</dd>
          </div>
          <div>
            <dt>Verified</dt>
            <dd>18+ only</dd>
          </div>
        </dl>
      </div>

      <div className="deck-panel">
        <div
          className="deck-stage"
          role="group"
          aria-roledescription="swipe deck"
          aria-label="Bottle suggestions. Right arrow adds to cart, left arrow skips."
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault()
              decide('right')
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault()
              decide('left')
            }
          }}
        >
          {done ? (
            <div className="deck-done">
              <p className="eyebrow">Deck finished</p>
              <p className="deck-done-title">That is the whole shelf for now.</p>
              <p className="deck-done-note">Run the deck again, or go back to the grid and pick by category.</p>
              <div className="hero-actions">
                <button type="button" className="btn btn-primary" onClick={reset}>
                  <RotateCcw size={16} aria-hidden /> Run the deck again
                </button>
                <a href="#shelf" className="btn btn-outline">
                  Pick from the shelf
                </a>
              </div>
            </div>
          ) : null}

          {third ? <div className="deck-card deck-card--third" aria-hidden /> : null}
          {next ? (
            <div className="deck-card deck-card--back" aria-hidden>
              <Image src={next.image} alt="" fill sizes="24rem" className="deck-media" />
            </div>
          ) : null}

          {current ? (
            <article
              className="deck-card deck-card--active"
              style={activeStyle}
              onPointerDown={(event) => {
                if (leaving) return
                start.current = { x: event.clientX, y: event.clientY }
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onWheel={(event) => event.preventDefault()}
              onDragStart={(event) => event.preventDefault()}
              onPointerMove={(event) => {
                if (!start.current) return
                setOffset({ x: event.clientX - start.current.x, y: event.clientY - start.current.y })
              }}
              onPointerUp={(event) => {
                const origin = start.current
                if (!origin) return
                start.current = null
                const x = event.clientX - origin.x
                if (x > THRESHOLD) decide('right')
                else if (x < -THRESHOLD) decide('left')
                else setOffset({ x: 0, y: 0 })
              }}
              onPointerCancel={() => {
                start.current = null
                setOffset({ x: 0, y: 0 })
              }}
            >
              <Image
                src={current.image}
                alt={`${current.name} bottle`}
                fill
                sizes="24rem"
                className="deck-media"
                draggable={false}
              />
              <div className="deck-shade" aria-hidden />

              <div className="deck-stamps" aria-hidden>
                <span className="deck-stamp deck-stamp--like" style={{ opacity: Math.max(0, offset.x) / THRESHOLD }}>
                  Add
                </span>
                <span
                  className="deck-stamp deck-stamp--skip"
                  style={{ opacity: Math.max(0, -offset.x) / THRESHOLD }}
                >
                  Skip
                </span>
              </div>

              <div className="deck-body">
                <p className="deck-house">
                  {current.house} · {current.volume} · {current.abv}
                </p>
                <h3 className="deck-name">{current.name}</h3>
                <p className="deck-note">{current.note}</p>
                <div className="deck-price">
                  <strong>{formatPeso(current.priceCentavos)}</strong>
                  <s>{formatPeso(current.compareAtCentavos)}</s>
                  <span className="deck-sold">
                    ★ {current.rating.toFixed(1)} · {current.sold.toLocaleString('en-PH')} sold
                  </span>
                </div>
              </div>
            </article>
          ) : null}
        </div>

        <p className="sr-only" role="status">
          {message}
        </p>

        <div className="deck-actions">
          <button
            type="button"
            className="deck-btn deck-btn--skip"
            aria-label="Ignore this bottle"
            disabled={done || Boolean(leaving)}
            onClick={() => decide('left')}
          >
            <X size={24} aria-hidden />
          </button>
          <button
            type="button"
            className="deck-btn deck-btn--undo"
            aria-label="Go back one bottle"
            disabled={index === 0 || Boolean(leaving)}
            onClick={() => {
              setIndex((value) => Math.max(0, value - 1))
              setMessage('Went back one bottle.')
            }}
          >
            <RotateCcw size={18} aria-hidden />
          </button>
          <button
            type="button"
            className="deck-btn deck-btn--add"
            aria-label="Add this bottle to cart"
            disabled={done || Boolean(leaving)}
            onClick={() => decide('right')}
          >
            <ShoppingBag size={22} aria-hidden />
          </button>
        </div>

        <div className="deck-progress" aria-hidden>
          <span style={{ width: `${(Math.min(index, swipeDeck.length) / swipeDeck.length) * 100}%` }} />
        </div>
        <p className="deck-hint">
          {done ? 'Deck complete' : `${index + 1} of ${swipeDeck.length} · drag the card or use the buttons`}
        </p>
      </div>
    </div>
  )
}
