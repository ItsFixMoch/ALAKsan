/**
 * All money in ALAKsan is handled as integer centavos (₱1.00 = 100).
 * Never do arithmetic with peso floats.
 */
export type Centavos = number

/** Converts a peso amount (e.g. 63) to centavos (6300). */
export function pesosToCentavos(pesos: number): Centavos {
  if (!Number.isFinite(pesos)) throw new Error('pesos must be a finite number')
  return Math.round(pesos * 100)
}

/** Converts centavos back to pesos. Display only — do not do math on the result. */
export function centavosToPesos(centavos: Centavos): number {
  return centavos / 100
}

/** Rounds half away from zero to a whole centavo. */
export function roundHalfUp(value: number): number {
  if (!Number.isFinite(value)) throw new Error('value must be a finite number')
  return value < 0 ? -Math.round(-value) : Math.round(value)
}

/**
 * A percentage of a centavo amount, rounded to the nearest centavo.
 * `percentOf(6300, 5) === 315` (₱3.15 commission on ₱63.00).
 */
export function percentOf(amountCentavos: Centavos, ratePercent: number): Centavos {
  return roundHalfUp((amountCentavos * ratePercent) / 100)
}

/** Formats centavos as Philippine pesos, e.g. 76112 -> "₱761.12". */
export function formatPeso(centavos: Centavos): string {
  const negative = centavos < 0
  const abs = Math.abs(Math.trunc(centavos))
  const pesos = Math.floor(abs / 100).toLocaleString('en-PH')
  const cents = String(abs % 100).padStart(2, '0')
  return `${negative ? '-' : ''}₱${pesos}.${cents}`
}

/** Sums a list of centavo amounts. */
export function sumCentavos(amounts: readonly Centavos[]): Centavos {
  return amounts.reduce((total, amount) => total + amount, 0)
}
