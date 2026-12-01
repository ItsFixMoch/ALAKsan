'use client'

import { formatPeso } from '@alaksan/shared'
import { Plus, SearchX } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import { categories, products, type Category } from '@/data/products'
import { useStore } from './store-provider'

const filters = ['All', ...categories] as const

export function ProductShelf() {
  const { query, setQuery, addToCart } = useStore()
  const [category, setCategory] = useState<(typeof filters)[number]>('All')

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return products.filter((product) => {
      const inCategory = category === 'All' || product.category === category
      const inSearch =
        needle.length === 0 ||
        `${product.name} ${product.house} ${product.category}`.toLowerCase().includes(needle)
      return inCategory && inSearch
    })
  }, [category, query])

  return (
    <div className="shelf">
      <div className="shelf-head">
        <div>
          <p className="eyebrow">The shelf</p>
          <h2 className="section-title">Bottles people keep coming back for.</h2>
        </div>
        <p className="shelf-count" aria-live="polite">
          {visible.length} {visible.length === 1 ? 'bottle' : 'bottles'}
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </p>
      </div>

      <div className="rail" role="group" aria-label="Filter by category">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className="chip"
            aria-pressed={category === filter}
            onClick={() => setCategory(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {query.trim() ? (
        <p className="shelf-note">
          Searching the shelf for <strong>{query.trim()}</strong>.{' '}
          <button type="button" className="link-button" onClick={() => setQuery('')}>
            Show everything
          </button>
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="empty">
          <SearchX size={22} aria-hidden />
          <p>
            No bottle matches that yet. Try another name, or{' '}
            <button type="button" className="link-button" onClick={() => { setQuery(''); setCategory('All') }}>
              clear the filters
            </button>
            .
          </p>
        </div>
      ) : (
        <ul className="shelf-grid">
          {visible.map((product) => {
            const off = Math.round((1 - product.priceCentavos / product.compareAtCentavos) * 100)
            return (
              <li key={product.id} className="card">
                <div className="card-media">
                  <Image
                    src={product.image}
                    alt={`${product.name} bottle`}
                    fill
                    sizes="(min-width: 80rem) 15vw, (min-width: 64rem) 22vw, (min-width: 48rem) 30vw, 45vw"
                    className="card-photo"
                  />
                  {off > 0 ? <span className="card-badge">{off}% off</span> : null}
                </div>
                <div className="card-body">
                  <h3 className="card-name">{product.name}</h3>
                  <p className="card-house">
                    {product.house} · {product.volume}
                  </p>
                  <div className="card-buy">
                    <div>
                      <p className="card-price">{formatPeso(product.priceCentavos)}</p>
                      <p className="card-meta">
                        <s>{formatPeso(product.compareAtCentavos)}</s>
                        <span>
                          ★ {product.rating.toFixed(1)} · {product.sold.toLocaleString('en-PH')} sold
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      className="card-add"
                      aria-label={`Add ${product.name} to cart`}
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={17} aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
