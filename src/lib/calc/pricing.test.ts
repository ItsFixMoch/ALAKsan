import { describe, expect, it } from 'vitest'
import { formatPeso, percentOf, pesosToCentavos } from './money'
import {
  DEFAULT_PRICING_SETTINGS,
  SYSTEM_STORE_KEY,
  buildQuote,
  buyerUnitPrice,
  commissionPerUnit,
  splitDeliveryFee,
  type QuoteLineInput,
} from './pricing'

function workedExampleLines(): QuoteLineInput[] {
  return [
    { source: 'user', sellerId: 'seller-a', basePriceCentavos: pesosToCentavos(60), qty: 2, name: 'Red Horse' },
    { source: 'system', basePriceCentavos: pesosToCentavos(500), qty: 1, name: 'System item' },
  ]
}

describe('commission', () => {
  it('adds 5% on top of the seller price (₱60 -> ₱63)', () => {
    expect(commissionPerUnit(6000, 5)).toBe(300)
    expect(buyerUnitPrice(6000, 5)).toEqual({ commissionCentavos: 300, unitPriceCentavos: 6300 })
  })

  it('never charges commission on system inventory', () => {
    const quote = buildQuote({ lines: [{ source: 'system', basePriceCentavos: 50000, qty: 1 }] })
    expect(quote.lines[0]?.commissionPerUnitCentavos).toBe(0)
    expect(quote.lines[0]?.unitPriceCentavos).toBe(50000)
  })
})

describe('delivery split', () => {
  it('splits evenly across stores', () => {
    expect(splitDeliveryFee(6000, 2)).toEqual([3000, 3000])
    expect(splitDeliveryFee(6000, 4)).toEqual([1500, 1500, 1500, 1500])
  })

  it('gives remainder centavos to the first stores', () => {
    expect(splitDeliveryFee(6100, 3)).toEqual([2034, 2033, 2033])
    expect(splitDeliveryFee(6001, 2)).toEqual([3001, 3000])
  })
})

describe('worked example (context.md 6.5)', () => {
  it('prices 2× Red Horse (₱60 -> ₱63) + 1 system item at ₱500, no vouchers', () => {
    const quote = buildQuote({ lines: workedExampleLines(), voucherBalance: 0 })

    expect(quote.lines[0]?.sellerPriceCentavos).toBe(6000)
    expect(quote.lines[0]?.commissionPerUnitCentavos).toBe(300)
    expect(quote.lines[0]?.unitPriceCentavos).toBe(6300)
    expect(quote.lines[0]?.lineTotalCentavos).toBe(12600)

    expect(quote.subtotalCentavos).toBe(62600)
    expect(quote.taxCentavos).toBe(7512)
    expect(quote.deliveryFeeCentavos).toBe(6000)
    expect(quote.deliveryShares.map((share) => share.deliveryShareCentavos)).toEqual([3000, 3000])
    expect(quote.deliveryChargedCentavos).toBe(6000)
    expect(quote.vouchersUsed).toBe(0)
    expect(quote.totalCentavos).toBe(76112)

    expect(formatPeso(quote.subtotalCentavos)).toBe('₱626.00')
    expect(formatPeso(quote.taxCentavos)).toBe('₱75.12')
    expect(formatPeso(quote.totalCentavos)).toBe('₱761.12')
  })

  it('uses two vouchers when the buyer has at least two', () => {
    const quote = buildQuote({ lines: workedExampleLines(), voucherBalance: 10 })
    expect(quote.vouchersUsed).toBe(2)
    expect(quote.deliveryChargedCentavos).toBe(0)
    expect(quote.totalCentavos).toBe(70112)
  })

  it('uses one voucher when only one is left', () => {
    const quote = buildQuote({ lines: workedExampleLines(), voucherBalance: 1 })
    expect(quote.vouchersUsed).toBe(1)
    expect(quote.deliveryShares.map((share) => share.chargedCentavos)).toEqual([0, 3000])
    expect(quote.deliveryChargedCentavos).toBe(3000)
    expect(quote.totalCentavos).toBe(73112)
  })

  it('treats system inventory as its own store in the split', () => {
    const quote = buildQuote({ lines: workedExampleLines(), voucherBalance: 0 })
    expect(quote.deliveryShares.map((share) => share.sellerId)).toEqual(['seller-a', null])
    expect(SYSTEM_STORE_KEY).toBe('__alaksan_system__')
  })

  it('charges ₱0 delivery and consumes no vouchers under the global promo', () => {
    const quote = buildQuote({ lines: workedExampleLines(), voucherBalance: 10, settings: { freeDeliveryPromo: true } })
    expect(quote.deliveryFeeCentavos).toBe(0)
    expect(quote.vouchersUsed).toBe(0)
    expect(quote.totalCentavos).toBe(70112)
  })
})

describe('pricing settings', () => {
  it('defaults to 12% tax, ₱60 delivery, 5% commission, promo off', () => {
    expect(DEFAULT_PRICING_SETTINGS).toEqual({
      taxRatePercent: 12,
      deliveryFeeCentavos: 6000,
      commissionRatePercent: 5,
      freeDeliveryPromo: false,
    })
  })

  it('respects an admin-edited commission and tax rate', () => {
    const quote = buildQuote({
      lines: [{ source: 'user', sellerId: 'seller-a', basePriceCentavos: 10000, qty: 1 }],
      settings: { commissionRatePercent: 10, taxRatePercent: 0, deliveryFeeCentavos: 0 },
    })
    expect(quote.lines[0]?.unitPriceCentavos).toBe(11000)
    expect(quote.taxCentavos).toBe(0)
    expect(quote.totalCentavos).toBe(11000)
  })

  it('rounds tax and commission to the nearest centavo', () => {
    expect(percentOf(12345, 12)).toBe(1481)
    expect(percentOf(333, 5)).toBe(17)
  })

  it('rejects invalid input', () => {
    expect(() => buildQuote({ lines: [] })).toThrow()
    expect(() => buildQuote({ lines: [{ source: 'system', basePriceCentavos: 100, qty: 0 }] })).toThrow()
    expect(() => buildQuote({ lines: [{ source: 'user', basePriceCentavos: 100, qty: 1 }] })).toThrow()
  })
})
