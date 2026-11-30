import { addDays, addMonths, addWeeks, format } from 'date-fns'
import { type Centavos, percentOf, sumCentavos } from './money'

export type InstallmentFrequency = 'daily' | 'weekly' | 'monthly'

/** Admin-editable in settings.installment_terms. */
export const INSTALLMENT_TERMS = [3, 6, 9, 12] as const
export type InstallmentTerm = (typeof INSTALLMENT_TERMS)[number]

/** Default settings.late_penalty_rate (percent, applied once per installment). */
export const DEFAULT_LATE_PENALTY_RATE_PERCENT = 3

export interface InstallmentPlanInput {
  /** Order total in centavos, tax and delivery included. */
  totalCentavos: Centavos
  /** Flat interest rate for the chosen frequency, in percent. */
  interestRatePercent: number
  numInstallments: number
  frequency: InstallmentFrequency
  /** First installment date. `yyyy-MM-dd` or a Date. */
  startDate: Date | string
}

export interface ScheduledInstallment {
  seqNo: number
  dueDate: string
  amountCentavos: Centavos
}

export interface InstallmentPlan {
  frequency: InstallmentFrequency
  numInstallments: number
  rateAppliedPercent: number
  principalCentavos: Centavos
  interestCentavos: Centavos
  totalPayableCentavos: Centavos
  installments: ScheduledInstallment[]
}

function toDate(value: Date | string): Date {
  if (value instanceof Date) return new Date(value.getTime())
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) throw new Error(`Invalid date "${value}", expected yyyy-MM-dd`)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

/** Interest = Total × rate(frequency), rounded to the nearest centavo. */
export function interestAmount(totalCentavos: Centavos, interestRatePercent: number): Centavos {
  return percentOf(totalCentavos, interestRatePercent)
}

/** Total Payable = Total + Interest. */
export function totalPayable(
  totalCentavos: Centavos,
  interestRatePercent: number,
): { interestCentavos: Centavos; totalPayableCentavos: Centavos } {
  const interestCentavos = interestAmount(totalCentavos, interestRatePercent)
  return { interestCentavos, totalPayableCentavos: totalCentavos + interestCentavos }
}

/**
 * Splits the payable amount into equal installments; the LAST installment
 * absorbs the rounding remainder. 79918 ÷ 3 -> [26639, 26639, 26640].
 */
export function splitInstallments(totalPayableCentavos: Centavos, numInstallments: number): Centavos[] {
  if (!Number.isInteger(numInstallments) || numInstallments < 1) {
    throw new Error('numInstallments must be a positive integer')
  }
  const base = Math.floor(totalPayableCentavos / numInstallments)
  const parts = Array.from({ length: numInstallments }, () => base)
  const remainder = totalPayableCentavos - base * numInstallments
  const lastIndex = numInstallments - 1
  parts[lastIndex] = (parts[lastIndex] ?? 0) + remainder
  return parts
}

/**
 * Adds n periods to the start date. Every due date is computed from the start,
 * so month-ends do not drift (Jan 31 + 1 month -> Feb 28, +2 months -> Mar 31).
 */
export function addPeriods(startDate: Date | string, frequency: InstallmentFrequency, periods: number): Date {
  const start = toDate(startDate)
  switch (frequency) {
    case 'daily':
      return addDays(start, periods)
    case 'weekly':
      return addWeeks(start, periods)
    case 'monthly':
      return addMonths(start, periods)
  }
}

/** Builds the flat-interest schedule. Interest is not tied to the term length. */
export function buildInstallmentSchedule(input: InstallmentPlanInput): InstallmentPlan {
  const { totalCentavos, interestRatePercent, numInstallments, frequency, startDate } = input
  if (!INSTALLMENT_TERMS.includes(numInstallments as InstallmentTerm)) {
    throw new Error(`numInstallments must be one of ${INSTALLMENT_TERMS.join(', ')}`)
  }
  if (!Number.isInteger(totalCentavos) || totalCentavos < 0) {
    throw new Error('totalCentavos must be a non-negative integer')
  }

  const { interestCentavos, totalPayableCentavos } = totalPayable(totalCentavos, interestRatePercent)
  const amounts = splitInstallments(totalPayableCentavos, numInstallments)

  const installments: ScheduledInstallment[] = amounts.map((amountCentavos, index) => ({
    seqNo: index + 1,
    dueDate: format(addPeriods(startDate, frequency, index + 1), 'yyyy-MM-dd'),
    amountCentavos,
  }))

  return {
    frequency,
    numInstallments,
    rateAppliedPercent: interestRatePercent,
    principalCentavos: totalCentavos,
    interestCentavos,
    totalPayableCentavos,
    installments,
  }
}

/** One-time late penalty: 3% of that installment's amount. 26639 -> 799. */
export function latePenalty(
  installmentAmountCentavos: Centavos,
  penaltyRatePercent: number = DEFAULT_LATE_PENALTY_RATE_PERCENT,
): Centavos {
  return percentOf(installmentAmountCentavos, penaltyRatePercent)
}

/** Amount to pay when overdue = installment + one-time penalty. 26639 + 799 = 27438. */
export function amountDue(
  installmentAmountCentavos: Centavos,
  penaltyCentavos: Centavos = 0,
): Centavos {
  return installmentAmountCentavos + penaltyCentavos
}

/** Sanity helper for tests / admin screens: schedule must equal the payable total. */
export function scheduleTotal(schedule: InstallmentPlan): Centavos {
  return sumCentavos(schedule.installments.map((installment) => installment.amountCentavos))
}
