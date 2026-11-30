import { QuotationSlip } from '@/components/quotation-slip'
import Link from 'next/link'

const facts = [
  { label: 'Delivery, once per quotation', value: '₱60.00' },
  { label: 'Commission on seller prices', value: '5%' },
  { label: 'Installment terms', value: '3 · 6 · 9 · 12' },
  { label: 'Delivery vouchers at sign-up', value: '10 free' },
]

const steps = [
  {
    title: 'Build the quotation',
    body: 'Add bottles from the house inventory and from any seller. Each seller price carries the 5% commission, and 12% tax is added once to the whole basket.',
  },
  {
    title: 'Each store answers',
    body: 'A store accepts its own items and the stock is reserved, or rejects them with a reason. Forty-eight hours of silence and that request expires.',
  },
  {
    title: 'The admin closes it out',
    body: 'Vouchers are reserved the moment you submit, then used only when the admin gives final approval. Rejections and cancellations return them.',
  },
  {
    title: 'Pay, then track the delivery',
    body: 'Cash on delivery for full payment, or upload proof for each installment. The order moves confirmed, for delivery, delivered, completed.',
  },
]

export default function HomePage() {
  return (
    <main id="main">
      {/* ---------------------------------------------------------------- Hero */}
      <div className="shell">
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <p className="eyebrow">A liquor marketplace in the Philippines</p>
            <h1 id="hero-title" className="hero-title">
              A whole shelf,
              <br />
              one <em>quotation</em>.
            </h1>
            <p className="hero-lead">
              Gather bottles from the house stock and from verified sellers, then send a single request. Every store
              approves its own items before the admin closes the order — and you decide whether to pay in full or
              across terms.
            </p>
            <div className="hero-actions">
              <Link href="#how" className="btn btn-primary">
                See how a request moves
              </Link>
              <Link href="#sell" className="btn btn-outline">
                Sell your bottles
              </Link>
            </div>

            <dl className="fact-strip">
              {facts.map((fact) => (
                <div className="fact" key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <QuotationSlip />
        </section>
      </div>

      {/* ----------------------------------------------------------------- How */}
      <section id="how" className="band" aria-labelledby="how-title">
        <div className="shell band-body">
          <div className="section-head">
            <div>
              <h2 id="how-title" className="section-title">
                From basket to bottle, in four stops.
              </h2>
              <p className="section-note">
                Nothing is reserved until a store accepts, and nothing is charged until the admin approves. A request
                costs you nothing until then.
              </p>
            </div>
            <p className="section-note section-note-narrow">
              Prices, stock and voucher balances are recalculated on the server before a request is accepted.
            </p>
          </div>

          <ol className="steps">
            {steps.map((step) => (
              <li className="step" key={step.title}>
                <div>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-body">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ----------------------------------------------------------------- Pay */}
      <section id="pay" className="band" aria-labelledby="pay-title">
        <div className="shell band-body">
          <h2 id="pay-title" className="section-title">
            Pay once, or across terms.
          </h2>
          <p className="section-note">
            Installments are online only. Interest is flat per frequency, so a longer plan costs the same rate as a
            short one.
          </p>

          <div className="pay-grid">
            <div className="pay-col">
              <h3>Pay in full</h3>
              <p>
                Cash on delivery or an online transfer, confirmed by the admin. Delivery is charged once for the whole
                quotation, however many stores it covers.
              </p>
              <ul className="pay-list">
                <li>
                  <span>Cash on delivery</span>
                  <span>rider checks ID</span>
                </li>
                <li>
                  <span>Online transfer</span>
                  <span>proof uploaded</span>
                </li>
                <li>
                  <span>Delivery split across stores</span>
                  <span>₱60.00 once</span>
                </li>
              </ul>
            </div>

            <div className="pay-col">
              <h3>Pay across terms</h3>
              <p>
                Three, six, nine or twelve installments, daily, weekly or monthly. The last installment absorbs the
                rounding; a missed one adds a single 3% penalty.
              </p>
              <ul className="pay-list">
                <li>
                  <span>Sample total, 2 stores</span>
                  <span>₱761.12</span>
                </li>
                <li>
                  <span>Interest, 5% monthly</span>
                  <span>+ ₱38.06</span>
                </li>
                <li>
                  <span>Three months</span>
                  <span>₱266.39 ×2 + ₱266.40</span>
                </li>
                <li>
                  <span>One missed installment</span>
                  <span>+ ₱7.99 once</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Sell */}
      <section id="sell" className="band" aria-labelledby="sell-title">
        <div className="shell band-inner">
          <div>
            <h2 id="sell-title" className="section-title">
              Your bottles, priced by you.
            </h2>
            <p className="section-note">
              One account buys and sells. List a bottle, the admin reviews it, and the marketplace adds its commission
              on top of your price — never underneath it.
            </p>

            <ul className="pay-list pay-list-lede">
              <li>
                <span>Verified sellers only</span>
                <span>ID + live selfie</span>
              </li>
              <li>
                <span>Payout account required</span>
                <span>before the first listing</span>
              </li>
              <li>
                <span>Paid after delivery</span>
                <span>admin records it</span>
              </li>
            </ul>
          </div>

          <div className="split-band">
            <p className="eyebrow">What the buyer sees</p>
            <h3 className="section-title split-band-title">
              You set ₱60. The shelf shows ₱63.
            </h3>

            <dl className="commission">
              <div>
                <dt>Your price</dt>
                <dd>₱60.00</dd>
              </div>
              <div>
                <dt>Commission, 5%</dt>
                <dd>₱3.00</dd>
              </div>
              <div>
                <dt>Buyer pays</dt>
                <dd>₱63.00</dd>
              </div>
            </dl>

            <p className="section-note">
              You are paid your own price for every unit that ships. Tax and delivery are added to the buyer&apos;s
              quotation, not deducted from your payout.
            </p>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- Age */}
      <section id="age" className="band" aria-labelledby="age-title">
        <div className="shell band-tight">
          <div className="age-notice">
            <h2 id="age-title">Adults only, every time.</h2>
            <p>
              Accounts pass email verification and a birthdate check. Buyers complete an ID and live-selfie review, and
              riders check ID at handover. Selling alcohol to minors is prohibited — drink responsibly.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
