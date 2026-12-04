import { format } from 'date-fns'
import { describe, expect, it } from 'vitest'
import { formatPeso } from './money'
import {
  addPeriods,
  amountDue,
  buildInstallmentSchedule,
  interestAmount,
  latePenalty,
  scheduleTotal,
  splitInstallments,
  totalPayable,
} from './installment'

describe('interest (context.md 6.5)', () => {
  it('charges a flat 5% of the order total', () => {
    expect(interestAmount(76112, 5)).toBe(3806)
    expect(totalPayable(76112, 5)).toEqual({ interestCentavos: 3806, totalPayableCentavos: 79918 })
    expect(formatPeso(79918)).toBe('₱799.18')
  })
})

describe('installment split', () => {
  it('puts the rounding remainder on the last installment', () => {
    expect(splitInstallments(79918, 3)).toEqual([26639, 26639, 26640])
    expect(splitInstallments(10000, 3)).toEqual([3333, 3333, 3334])
    expect(splitInstallments(900, 3)).toEqual([300, 300, 300])
  })

  it('always sums back to the payable total', () => {
    for (const total of [79918, 76112, 100001, 3]) {
      for (const term of [3, 6, 9, 12]) {
        const parts = splitInstallments(total, term)
        expect(parts.reduce((a, b) => a + b, 0)).toBe(total)
      }
    }
  })
})

describe('schedule', () => {
  it('builds a monthly plan of ₱266.39 / ₱266.39 / ₱266.40', () => {
    const plan = buildInstallmentSchedule({
      totalCentavos: 76112,
      interestRatePercent: 5,
      numInstallments: 3,
      frequency: 'monthly',
      startDate: '2025-01-15',
    })

    expect(plan.interestCentavos).toBe(3806)
    expect(plan.totalPayableCentavos).toBe(79918)
    expect(plan.installments.map((i) => i.amountCentavos)).toEqual([26639, 26639, 26640])
    expect(plan.installments.map((i) => i.dueDate)).toEqual(['2025-02-15', '2025-03-15', '2025-04-15'])
    expect(plan.installments.map((i) => i.seqNo)).toEqual([1, 2, 3])
    expect(scheduleTotal(plan)).toBe(plan.totalPayableCentavos)
  })

  it('computes month-end due dates from the start, so they do not drift', () => {
    const plan = buildInstallmentSchedule({
      totalCentavos: 30000,
      interestRatePercent: 0,
      numInstallments: 3,
      frequency: 'monthly',
      startDate: '2025-01-31',
    })
    expect(plan.installments.map((i) => i.dueDate)).toEqual(['2025-02-28', '2025-03-31', '2025-04-30'])
  })

  it('supports daily and weekly frequencies for every allowed term', () => {
    expect(format(addPeriods('2025-01-01', 'daily', 3), 'yyyy-MM-dd')).toBe('2025-01-04')
    expect(format(addPeriods('2025-01-01', 'weekly', 3), 'yyyy-MM-dd')).toBe('2025-01-22')

    for (const term of [3, 6, 9, 12] as const) {
      const plan = buildInstallmentSchedule({
        totalCentavos: 100000,
        interestRatePercent: 2,
        numInstallments: term,
        frequency: 'weekly',
        startDate: '2025-01-01',
      })
      expect(plan.installments).toHaveLength(term)
      expect(scheduleTotal(plan)).toBe(102000)
    }
  })

  it('rejects terms that are not 3, 6, 9 or 12', () => {
    expect(() =>
      buildInstallmentSchedule({
        totalCentavos: 100000,
        interestRatePercent: 5,
        numInstallments: 5,
        frequency: 'monthly',
        startDate: '2025-01-01',
      }),
    ).toThrow()
  })
})

describe('late penalty', () => {
  it('applies 3% once: ₱7.99 on ₱266.39 -> ₱274.38 to pay', () => {
    const penalty = latePenalty(26639)
    expect(penalty).toBe(799)
    expect(amountDue(26639, penalty)).toBe(27438)
    expect(formatPeso(amountDue(26639, penalty))).toBe('₱274.38')
  })
})
