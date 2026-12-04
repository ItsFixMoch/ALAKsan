'use client'

import type { Product } from '@/data/products'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

export interface CartLine {
  id: string
  name: string
  image: string
  priceCentavos: number
  qty: number
}

interface StoreValue {
  query: string
  setQuery: (value: string) => void
  cart: CartLine[]
  itemCount: number
  addToCart: (product: Product) => void
  setQty: (id: string, qty: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
}

const StoreContext = createContext<StoreValue | null>(null)
const CART_KEY = 'alaksan.cart.v1'

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [notice, setNotice] = useState('')
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // The cart lives in the browser only for now; the API owns it once auth lands.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_KEY)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (Array.isArray(parsed)) setCart(parsed as CartLine[])
      }
    } catch {
      // A corrupt entry is not worth a broken page: start empty.
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // Private mode can refuse storage; the cart still works for this visit.
    }
  }, [cart, hydrated])

  useEffect(() => {
    return () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current)
    }
  }, [])

  const announce = useCallback((message: string) => {
    setNotice(message)
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 2600)
  }, [])

  const addToCart = useCallback(
    (product: Product) => {
      setCart((lines) => {
        const existing = lines.find((line) => line.id === product.id)
        if (existing) {
          return lines.map((line) => (line.id === product.id ? { ...line, qty: line.qty + 1 } : line))
        }
        return [
          ...lines,
          {
            id: product.id,
            name: product.name,
            image: product.image,
            priceCentavos: product.priceCentavos,
            qty: 1,
          },
        ]
      })
      announce(`${product.name} added to cart.`)
    },
    [announce],
  )

  const setQty = useCallback((id: string, qty: number) => {
    setCart((lines) =>
      qty <= 0
        ? lines.filter((line) => line.id !== id)
        : lines.map((line) => (line.id === id ? { ...line, qty } : line)),
    )
  }, [])

  const removeFromCart = useCallback((id: string) => {
    setCart((lines) => lines.filter((line) => line.id !== id))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const itemCount = useMemo(() => cart.reduce((total, line) => total + line.qty, 0), [cart])

  const value = useMemo<StoreValue>(
    () => ({ query, setQuery, cart, itemCount, addToCart, setQty, removeFromCart, clearCart }),
    [query, cart, itemCount, addToCart, setQty, removeFromCart, clearCart],
  )

  return (
    <StoreContext.Provider value={value}>
      {children}
      <p className={notice ? 'toast' : 'toast toast--hidden'} role="status">
        {notice}
      </p>
    </StoreContext.Provider>
  )
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used inside StoreProvider')
  return value
}
