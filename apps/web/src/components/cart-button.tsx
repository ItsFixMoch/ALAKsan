'use client'

import { buildQuote, formatPeso } from '@alaksan/shared'
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from './store-provider'

export function CartButton() {
  const { cart, itemCount, setQty, removeFromCart } = useStore()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open])

  const quote =
    cart.length > 0
      ? buildQuote({
          lines: cart.map((line) => ({
            source: 'system' as const,
            basePriceCentavos: line.priceCentavos,
            qty: line.qty,
            name: line.name,
          })),
          voucherBalance: 0,
        })
      : null

  return (
    <>
      <button
        type="button"
        className="icon-btn cart-btn"
        aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : 'Cart, empty'}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <ShoppingCart size={19} aria-hidden />
        {itemCount > 0 ? <span className="count">{itemCount}</span> : null}
      </button>

      {open && mounted
        ? createPortal(
            <div className="drawer-layer" role="dialog" aria-modal="true" aria-label="Your cart">
              <button type="button" className="drawer-backdrop" aria-label="Close cart" onClick={() => setOpen(false)} />
              <div className="drawer">
                <div className="drawer-head">
                  <div>
                    <p className="drawer-title">Your cart</p>
                    <p className="drawer-sub">
                      {itemCount} {itemCount === 1 ? 'bottle' : 'bottles'}
                    </p>
                  </div>
                  <button type="button" className="icon-btn" aria-label="Close cart" onClick={() => setOpen(false)}>
                    <X size={18} aria-hidden />
                  </button>
                </div>

                <div className="drawer-list">
                  {cart.length === 0 ? (
                    <p className="drawer-empty">Nothing here yet. Swipe right on a bottle, or pick one from the shelf.</p>
                  ) : (
                    <ul>
                      {cart.map((line) => (
                        <li className="drawer-line" key={line.id}>
                          <Image
                            src={line.image}
                            alt=""
                            width={56}
                            height={56}
                            className="drawer-thumb"
                          />
                          <div>
                            <p className="drawer-line-name">{line.name}</p>
                            <p className="drawer-line-price">{formatPeso(line.priceCentavos)}</p>
                            <div className="qty">
                              <button
                                type="button"
                                aria-label={`One less ${line.name}`}
                                onClick={() => setQty(line.id, line.qty - 1)}
                              >
                                <Minus size={13} aria-hidden />
                              </button>
                              <span aria-live="polite">{line.qty}</span>
                              <button
                                type="button"
                                aria-label={`One more ${line.name}`}
                                onClick={() => setQty(line.id, line.qty + 1)}
                              >
                                <Plus size={13} aria-hidden />
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="drawer-remove"
                            aria-label={`Remove ${line.name}`}
                            onClick={() => removeFromCart(line.id)}
                          >
                            <Trash2 size={16} aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {quote ? (
                  <div className="drawer-totals">
                    <p className="row">
                      <span>Subtotal</span>
                      <span>{formatPeso(quote.subtotalCentavos)}</span>
                    </p>
                    <p className="row">
                      <span>Tax, 12%</span>
                      <span>{formatPeso(quote.taxCentavos)}</span>
                    </p>
                    <p className="row">
                      <span>Delivery, charged once</span>
                      <span>{formatPeso(quote.deliveryChargedCentavos)}</span>
                    </p>
                    <p className="row row--total">
                      <span>Total, cash or terms</span>
                      <span>{formatPeso(quote.totalCentavos)}</span>
                    </p>
                    <a className="btn btn-primary drawer-cta" href="/login" onClick={() => setOpen(false)}>
                      Start checkout
                    </a>
                    <p className="drawer-note">
                      Stores approve their own bottles before a request is final. The server re-prices the whole
                      quotation at that moment.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
