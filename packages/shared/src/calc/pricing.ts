import { type Centavos, percentOf, sumCentavos } from './money'

export type StockSource = 'system' | 'user'

/** Where system (Admin) inventory sits in the per-store delivery split. */
export const SYSTEM_STORE_KEY = '__alaksan_system__'

export interface PricingSettings {
  /** Tax rate in percent, tax-exclusive (default 12). */
  taxRatePercent: number
  /** Delivery fee for one whole quotation, in centavos (default ₱60 = 6000). */
  deliveryFeeCentavos: Centavos
  /** Commission added on top of user-listed prices, in percent (default 5). */
  commissionRatePercent: number
  /** Global free-delivery promo: delivery is ₱0 and no vouchers are consumed. */
  freeDeliveryPromo: boolean
}

export const DEFAULT_PRICING_SETTINGS: PricingSettings = {
  taxRatePercent: 12,
  deliveryFeeCentavos: 6000,
  commissionRatePercent: 5,
  freeDeliveryPromo: false,
}

export interface QuoteLineInput {
  source: StockSource
  /** User inventory: the seller's price. System inventory: the Admin's price. */
  basePriceCentavos: Centavos
  qty: number
  sellerId?: string | null
  productId?: string
  name?: string
}

export interface QuoteLine {
  source: StockSource
  productId: string | null
  sellerId: string | null
  name: string
  sellerPriceCentavos: Centavos
  commissionPerUnitCentavos: Centavos
  unitPriceCentavos: Centavos
  qty: number
  lineTotalCentavos: Centavos
}

export interface DeliveryShare {
  sellerId: string | null
  /** This store's slice of the delivery fee before vouchers. */
  deliveryShareCentavos: Centavos
  /** What the buyer actually pays for this store's delivery. */
  chargedCentavos: Centavos
  voucherUsed: boolean
}

export interface QuoteResult {
  lines: QuoteLine[]
  subtotalCentavos: Centavos
  taxCentavos: Centavos
  deliveryFeeCentavos: Centavos
  deliveryShares: DeliveryShare[]
  deliveryChargedCentavos: Centavos
  vouchersUsed: number
  totalCentavos: Centavos
}

export interface QuoteInput {
  lines: readonly QuoteLineInput[]
  settings?: Partial<PricingSettings>
  /** Delivery vouchers available to the buyer at this moment. */
  voucherBalance?: number
}

export function resolvePricingSettings(settings: Partial<PricingSettings> = {}): PricingSettings {
  return { ...DEFAULT_PRICING_SETTINGS, ...settings }
}

/** Commission per unit in centavos: round(seller price × commission rate). */
export function commissionPerUnit(sellerPriceCentavos: Centavos, commissionRatePercent: number): Centavos {
  return percentOf(sellerPriceCentavos, commissionRatePercent)
}

/** ₱60 seller price at 5% -> ₱63 buyer price (315 centavos commission). */
export function buyerUnitPrice(
  basePriceCentavos: Centavos,
  commissionRatePercent: number,
): { commissionCentavos: Centavos; unitPriceCentavos: Centavos } {
  const commissionCentavos = commissionPerUnit(basePriceCentavos, commissionRatePercent)
  return { commissionCentavos, unitPriceCentavos: basePriceCentavos + commissionCentavos }
}

/**
 * Splits a delivery fee evenly across distinct stores.
 * Remainder centavos go to the first stores, in order.
 * splitDeliveryFee(6100, 3) -> [2034, 2033, 2033]
 */
export function splitDeliveryFee(feeCentavos: Centavos, storeCount: number): Centavos[] {
  if (!Number.isInteger(storeCount) || storeCount < 0) throw new Error('storeCount must be a non-negative integer')
  if (storeCount === 0) return []
  const base = Math.floor(feeCentavos / storeCount)
  const remainder = feeCentavos - base * storeCount
  return Array.from({ length: storeCount }, (_, index) => base + (index < remainder ? 1 : 0))
}

/**
 * Prices a multi-seller quotation. This is preview math — the server recalculates
 * with live prices and voucher balances before a purchase request is accepted.
 */
export function buildQuote(input: QuoteInput): QuoteResult {
  const settings = resolvePricingSettings(input.settings)
  if (input.lines.length === 0) throw new Error('A quotation needs at least one line')

  const lines: QuoteLine[] = input.lines.map((line) => {
    if (!Number.isInteger(line.qty) || line.qty <= 0) {
      throw new Error(`Invalid quantity for "${line.name ?? line.productId ?? 'item'}"`)
    }
    if (!Number.isInteger(line.basePriceCentavos) || line.basePriceCentavos < 0) {
      throw new Error(`Invalid price for "${line.name ?? line.productId ?? 'item'}"`)
    }
    if (line.source === 'user' && !line.sellerId) {
      throw new Error('User inventory lines require a sellerId')
    }

    const commission =
      line.source === 'user' ? commissionPerUnit(line.basePriceCentavos, settings.commissionRatePercent) : 0
    const unitPriceCentavos = line.basePriceCentavos + commission

    return {
      source: line.source,
      productId: line.productId ?? null,
      sellerId: line.source === 'user' ? (line.sellerId ?? null) : null,
      name: line.name ?? '',
      sellerPriceCentavos: line.basePriceCentavos,
      commissionPerUnitCentavos: commission,
      unitPriceCentavos,
      qty: line.qty,
      lineTotalCentavos: unitPriceCentavos * line.qty,
    }
  })

  const subtotalCentavos = sumCentavos(lines.map((line) => line.lineTotalCentavos))
  const taxCentavos = percentOf(subtotalCentavos, settings.taxRatePercent)

  // Distinct stores in first-appearance order. System inventory counts as one store.
  const storeOrder: Array<{ key: string; sellerId: string | null }> = []
  for (const line of lines) {
    const key = line.source === 'user' ? (line.sellerId as string) : SYSTEM_STORE_KEY
    if (!storeOrder.some((store) => store.key === key)) {
      storeOrder.push({ key, sellerId: line.source === 'user' ? line.sellerId : null })
    }
  }

  const deliveryFeeCentavos = settings.freeDeliveryPromo ? 0 : settings.deliveryFeeCentavos
  const shares = splitDeliveryFee(deliveryFeeCentavos, storeOrder.length)
  let remainingVouchers = Math.max(0, Math.trunc(input.voucherBalance ?? 0))

  const deliveryShares: DeliveryShare[] = storeOrder.map((store, index) => {
    const share = shares[index] ?? 0
    const voucherUsed = deliveryFeeCentavos > 0 && share > 0 && remainingVouchers > 0
    if (voucherUsed) remainingVouchers -= 1
    return {
      sellerId: store.sellerId,
      deliveryShareCentavos: share,
      chargedCentavos: voucherUsed ? 0 : share,
      voucherUsed,
    }
  })

  const deliveryChargedCentavos = sumCentavos(deliveryShares.map((share) => share.chargedCentavos))
  const vouchersUsed = deliveryShares.filter((share) => share.voucherUsed).length

  return {
    lines,
    subtotalCentavos,
    taxCentavos,
    deliveryFeeCentavos,
    deliveryShares,
    deliveryChargedCentavos,
    vouchersUsed,
    totalCentavos: subtotalCentavos + taxCentavos + deliveryChargedCentavos,
  }
}
