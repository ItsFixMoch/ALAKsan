'use client'

import {
  buildInstallmentSchedule,
  buildQuote,
  formatPeso,
  latePenalty,
  pesosToCentavos,
  type InstallmentTerm,
} from '@alaksan/shared'
import { useState } from 'react'

/** Sample quotation from docs/context.md 6.5: two stores, one system item. */
const SAMPLE = buildQuote({
  lines: [
    { source: 'user', sellerId: 'seller-a', basePriceCentavos: pesosToCentavos(60), qty: 2, name: 'Red Horse 500ml' },
    { source: 'system', basePriceCentavos: pesosToCentavos(500), qty: 1, name: 'House reserve, 750ml' },
  ],
  voucherBalance: 0,
})

/** Sample rate only: real interest rates are set by the admin per frequency. */
const MONTHLY_RATE_PERCENT = 5
const PREVIEW_START = '2026-01-31'
const TERMS: InstallmentTerm[] = [3, 6, 9, 12]

type Plan = 'full' | InstallmentTerm

export function QuotationSlip() {
  const [plan, setPlan] = useState<Plan>('full')

  const schedule =
    plan === 'full'
      ? null
      : buildInstallmentSchedule({
          totalCentavos: SAMPLE.totalCentavos,
          interestRatePercent: MONTHLY_RATE_PERCENT,
          numInstallments: plan,
          frequency: 'monthly',
          startDate: PREVIEW_START,
        })

  const firstInstallment = schedule?.installments[0]?.amountCentavos ?? 0
  const totalShown = schedule ? schedule.totalPayableCentavos : SAMPLE.totalCentavos

  return (
    <div className="slip-wrap" id="quotation">
      <div className="slip">
        <div className="slip-head">
          <div>
            <p className="slip-kicker">Quotation preview</p>
            <p className="slip-ref">№ Q-2601-0412</p>
          </div>
          <span className="slip-stamp">
            18+ ONLY
            <br />
            VERIFIED
          </span>
        </div>

        <dl className="slip-lines">
          {SAMPLE.lines.map((line) => (
            <div className="slip-line" key={`${line.sellerId ?? 'house'}-${line.name}`}>
              <dt>
                {line.qty} × {line.name}
                <span>
                  {line.source === 'user'
                    ? `Seller A · ${formatPeso(line.sellerPriceCentavos)} + ${formatPeso(line.commissionPerUnitCentavos)} commission`
                    : 'House inventory'}
                </span>
              </dt>
              <dd>{formatPeso(line.lineTotalCentavos)}</dd>
            </div>
          ))}

          <div className="slip-line slip-subtotal">
            <dt>Subtotal</dt>
            <dd>{formatPeso(SAMPLE.subtotalCentavos)}</dd>
          </div>
          <div className="slip-line">
            <dt>Tax, 12%</dt>
            <dd>{formatPeso(SAMPLE.taxCentavos)}</dd>
          </div>
          <div className="slip-line">
            <dt>
              Delivery
              <span>{SAMPLE.deliveryShares.length} stores · charged once</span>
            </dt>
            <dd>{formatPeso(SAMPLE.deliveryChargedCentavos)}</dd>
          </div>
          {schedule ? (
            <div className="slip-line">
              <dt>
                Flat interest, {MONTHLY_RATE_PERCENT}% monthly
                <span>One rate for the whole plan</span>
              </dt>
              <dd>{formatPeso(schedule.interestCentavos)}</dd>
            </div>
          ) : null}
        </dl>

        <div className="slip-switch" role="group" aria-label="Payment plan">
          <button type="button" aria-pressed={plan === 'full'} onClick={() => setPlan('full')}>
            Pay in full
          </button>
          {TERMS.map((term) => (
            <button key={term} type="button" aria-pressed={plan === term} onClick={() => setPlan(term)}>
              {term} months
            </button>
          ))}
        </div>

        <div className="slip-perf" aria-hidden />

        <div className="slip-total">
          <span className="slip-total-label">{schedule ? `Payable, ${plan} months` : 'Total due'}</span>
          <span className="slip-total-value">{formatPeso(totalShown)}</span>
        </div>

        <p className="sr-only" role="status">
          {schedule
            ? `${plan} months: ${formatPeso(totalShown)} payable, ${formatPeso(firstInstallment)} a month.`
            : `Pay in full: ${formatPeso(totalShown)} due.`}
        </p>

        <p className="slip-plan">
          {schedule ? (
            <>
              <strong>{formatPeso(firstInstallment)}</strong> a month, last one settles the rounding. A missed
              installment adds <strong>{formatPeso(latePenalty(firstInstallment))}</strong> once.
            </>
          ) : (
            <>Cash on delivery or online transfer. The rider checks ID before handing over.</>
          )}
        </p>

        <p className="slip-foot">
          A preview using the sample rates. ALAKsan recalculates price, stock and vouchers on the server before a
          request is accepted.
        </p>
      </div>
    </div>
  )
}
