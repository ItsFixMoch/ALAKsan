# ALAKsan: Project Context

> **Read this first.** It is the single source of truth for the plan, decisions, stack, and conventions. Implementation status for the current branch is in section 17.
> If code and this file disagree, ask the team lead, then update this file. Don't silently diverge.
> Sections marked **OPEN** are not decided yet. Don't assume an answer, ask.

---

## 1. Project summary

**ALAKsan** is an online liquor marketplace (Philippines, PHP, **18+ only**). It connects customers with sellers. It is built on the **E-Comm Field** requirements.

- **Buyers** browse products from the Admin's inventory and from other users' inventories.
- **Sellers** are regular users who list their own products for the Admin to approve.
- **One account is both Buyer and Seller.**
- Buyers build a multi-seller quotation, pick Full Payment or Installment, then submit a purchase request.
- Each seller approves their own items, and then the Admin gives final approval.
- Payments are recorded manually. There is no payment gateway.
- It must be a **PWA** (installable, offline-capable, push notifications).
- Emphasis is on **responsible alcohol retailing**: age verification (ID + live selfie), warnings, and audit trails.

**Theme:** premium **black, gold, yellow, red**. Gold is the primary color, yellow marks highlights and promos, and red is for danger, 18+ warnings, and destructive actions.

---

## 2. Tech stack

| Layer                     | Choice                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Language                  | **TypeScript** (strict) everywhere                                                                                                          |
| Repo                      | **Single Next.js app** (flattened). **One Vercel project** (repo root).           |
| Frontend                  | **Next.js (App Router)**, TanStack Query, React Hook Form + Zod, Tailwind CSS v4, lucide-react, date-fns                                    |
| Backend                   | **Nest.js** (Express adapter) in `src/nest`. Served by Next.js through the catch-all Pages API route `src/pages/api/[...path].ts`.       |
| Database / Auth / Storage | **Supabase** (Postgres + RLS + RPC functions, Auth, Storage)                                                                                |
| PWA                       | **Serwist** (`@serwist/next`). Service worker source at `src/app/sw.ts`.                                                           |
| Offline storage           | **Dexie** (IndexedDB), client only                                                                                                          |
| Email                     | **Nodemailer + Gmail SMTP** (a dedicated Gmail account with an App Password). Supabase Auth emails use the same SMTP as Custom SMTP.        |
| PDF                       | **pdfkit** (server side)                                                                                                                    |
| Push                      | **web-push** (VAPID)                                                                                                                        |
| Face liveness             | **@mediapipe/tasks-vision** (browser-side Face Landmarker), client component only (`"use client"`, dynamic import)                          |
| Scheduled jobs            | **Vercel Cron** calling `/api/cron/*`. `@nestjs/schedule` is NOT used (serverless).                                                         |
| Tests                     | **Vitest** for `src/lib/calc`, **Jest** for `src/nest`                                                                      |
| CI / project mgmt         | GitHub Projects (iterative), GitHub Issues and PRs                                                                                          |

> History: the earliest plan used Next.js + TypeScript. It was replaced by Vite + Express (JavaScript) because the repo scaffold existed that way. By team decision it is now **Next.js + Nest.js (TypeScript)** in one Vercel deployment, flattened to a single app (no workspaces). Business rules, schema, RLS, and RPC design are unchanged.

---

## 3. Repository structure

```
ALAKsan/
├─ src/
│  ├─ app/                         Next.js App Router (pages, layouts, manifest.ts, sw.ts)
│  │  ├─ (auth)/                   auth pages (login, register, reset-password)
│  │  ├─ api/[...path]/            catch-all: bootstraps Nest, forwards /api/*
│  │  ├─ offline/                  PWA offline fallback
│  │  ├─ privacy/                  Privacy notice placeholder
│  │  ├─ terms/                    Terms placeholder
│  │  ├─ globals.css               design system (tokens, type, components)
│  │  ├─ layout.tsx                root layout
│  │  └─ page.tsx                  landing/storefront
│  ├─ components/                  shared UI (header, footer, cart, shelf, swipe deck)
│  ├─ data/                        storefront sample data (products.ts)
│  ├─ lib/                         shared utilities
│  │  ├─ calc/                     @alaksan/shared equivalent: money.ts, pricing.ts, installment.ts (+ tests)
│  │  ├─ api.ts                    browser API client (fetch /api/*)
│  │  └─ supabase.ts               browser Supabase client
│  ├─ nest/                        Nest.js backend (server-only, NOT imported by client components)
│  │  ├─ server.ts                 serverless Nest bootstrap used by the catch-all
│  │  ├─ main.ts                   local standalone debug only (:4000)
│  │  ├─ app.module.ts
│  │  ├─ common/                   guards (AuthGuard, AdminGuard, CronSecretGuard), decorators, tokens.ts, types.ts
│  │  ├─ modules/                  health, cron, ... (one folder per module)
│  │  └─ lib/                      lib.module.ts, supabase.service.ts, mailer.service.ts, env.ts
│  ├─ tests/                       unit + integration specs
│  ├─ hooks/                       (reserved for future custom hooks)
│  ├─ services/                    (reserved for future service layers)
│  ├─ types/                       (reserved for shared types)
│  ├─ schemas/                     (reserved for Zod/validation schemas)
│  ├─ constants/                   (reserved for app constants)
│  └─ utils/                       (reserved for pure utilities)
├─ public/                         static assets (logo.svg, icons/, images/)
├─ scripts/                        maintenance scripts (generate-icons.mjs)
├─ supabase/                       migrations/ (starter schema committed)
├─ docs/                           context.md + architecture/api/deployment/development docs
├─ .github/                        workflows/ (reserved)
├─ prisma/                         (reserved — not used; Supabase is the DB)
├─ .env  .env.example  .gitignore
├─ package.json  tsconfig.json  tsconfig.base.json  next.config.ts  vercel.json  postcss.config.mjs  vitest.config.ts
```

Rules:

- `packages/shared` is pure TypeScript with no framework imports. It is used by BOTH web and api.
- `packages/shared` may only import packages installed in its own or the root `package.json` (for example `date-fns`).
- `packages/api` is server only. **Never import `@alaksan/api` from client components.**
- Only `NEXT_PUBLIC_*` variables reach the browser. Never expose `SUPABASE_SERVICE_ROLE_KEY`.
- `apps/web` owns the only Next.js app; `client/` is the old Vite prototype and must not receive new work.
- `supabase/migrations` is the only place schema changes live. Apply them with the Supabase CLI or the SQL editor.
- Every injected Nest provider must work under Next's compiler (see the DI spike in Iteration 0). If decorator metadata is unreliable, use explicit `@Inject(Token)` or build `packages/api` with `tsc`.

---

## 4. Architecture and conventions

```
Browser / Installed PWA
 ├─ React UI (Next.js) ── Dexie (offline cache, cart, drafts, sync queue)
 ├─ Service Worker (Serwist): app shell, image cache, push
 └─ MediaPipe (liveness)
        │  (Supabase JS: auth, direct file uploads, RLS-protected reads)
        │  (fetch /api/*: business operations)
        ▼
Vercel (ONE project): Next.js app + /api catch-all → Nest.js + Cron
        ▼
Supabase: Postgres (RLS + RPC) • Auth • Storage
```

**Hard rules**

1. **The server is the source of truth.** Price, tax, interest, penalty, voucher, and stock calculations are done server side (Nest). The client uses the same `packages/shared` calc only to _preview_.
2. **Money is integer centavos** in calc code and `numeric(12,2)` in the DB. **Never use floats.**
3. **Critical multi-step operations are Postgres RPC functions** with row locks (`SELECT … FOR UPDATE`) so each runs in one transaction. Examples: seller accept (reserve stock), admin final approval (deduct stock, use vouchers, create transaction and installment plan), cancel, expire.
4. **RLS is enabled on every table.** Users see only their own rows. Admin is checked through `profiles.role = 'admin'`. The Nest service-role client bypasses RLS, so **every controller must be protected by `AuthGuard` (and `AdminGuard` where needed) and must verify ownership itself.**
5. **Files never go through Nest.** Vercel limits request bodies to 4.5 MB. The browser uploads directly to Supabase Storage, and Nest receives only the storage path.
6. **Auth:** the client uses Supabase Auth directly (sign up, sign in, reset). `apps/web/src/lib/api.ts` sends the access token as `Authorization: Bearer`, and the Nest `AuthGuard` verifies it with `supabaseAdmin.auth.getUser(token)`.
7. **Do not cache API responses in the service worker.** Offline data lives in Dexie. The Serwist navigation fallback must deny `/api/`.
8. **Quotation, Purchase Request, and Transaction are separate records.** Never merge them.
9. **System Inventory and User Inventory are separate tables.** Never merge them. Browsing uses the `marketplace_listings` **view**.
10. **Every state change that matters writes an `audit_logs` row and triggers its notifications automatically.**
11. **No long-running or in-process scheduled work in Nest.** Use Vercel Cron endpoints. Keep them idempotent.
12. **The catch-all route must set `bodyParser: false`**, otherwise Nest receives a broken body.

**Git workflow:** `main` is production. Branches are `feature/<issue-no>-short-name`. Commits are `type(scope): message (#issue)`. PRs contain `Closes #<issue>`. `main` is protected (PR required). Each PR gets a Vercel preview URL.

---

## 5. Roles and access

| Role             | Access                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------- |
| Guest            | Landing page and browse products                                                       |
| User, unverified | Browse only. Cannot buy or sell until email verification, 18+ check, and KYC are done. |
| User, verified   | Buy, sell, quotations, orders, installments. One account is both Buyer and Seller.     |
| Admin            | Everything under `/admin`                                                              |

The first Admin is made by registering normally, then running:

```sql
update profiles set role = 'admin' where id = '<user-id>';
```

---

## 6. Business rules (locked)

### 6.1 Inventory

- **System Inventory:** managed manually by the Admin. No commission.
- **User Inventory:** submitted by users (name, description, images, price, quantity). Status: `pending → approved | rejected` (with reason), and `unlisted`. **It is not visible in the marketplace until the Admin approves it.**
- A seller must have **at least one active payout account** (GCash, Maya, bank, or QR) before they can list products.
- Stock fields: `stock` and `reserved_qty`. **Available = stock − reserved_qty.**

### 6.2 Pricing

```
User-listed item:  commission = round(seller_price × commission_rate)    default 5%
                   unit_price = seller_price + commission                (price the buyer sees)
System item:       commission = 0; unit_price = the Admin's price

Subtotal  = Σ (unit_price × qty)
Tax       = Subtotal × tax_rate        default 12%, tax-exclusive, Admin-editable; delivery is NOT taxed
Delivery  = delivery_fee (default ₱60), charged ONCE per quotation,
            split evenly across distinct stores; remainder centavos go to the first stores
            (see vouchers below; the optional global free-delivery promo sets it to ₱0)
Total     = Subtotal + Tax + Delivery
```

Example: the seller sets ₱60 → the marketplace shows **₱63**. The seller receives ₱60 per unit and the platform keeps ₱3.

### 6.3 Free Delivery Vouchers

- Each new user sees a **pop-up on first login after email verification**: "Claim your free delivery vouchers". The default is **10** (`settings.welcome_voucher_count`, Admin-editable). Each account can claim **once**. Vouchers have **no expiry** by default.
- **One voucher covers one store's delivery share.** A one-store order uses 1 voucher.
- Vouchers are used up first. Once the user has none, that store's delivery share is charged to the buyer.
- The optional **global free-delivery promo** (`promos` / settings flag) still exists. When active, delivery is ₱0 and **no vouchers are consumed**.
- **Lifecycle** (matches "no deduction at quotation"):
  ```
  Quotation              → preview only; nothing reserved or used
  Request submitted      → voucher RESERVED
  Admin final approval   → voucher USED
  Reject / cancel / expire / seller rejects → voucher back to AVAILABLE
  ```
- The delivery fee shown on the quotation uses the voucher balance at that moment. On submit, the server **recalculates**. If the total changed, the buyer must confirm the new amount.
- **Anti-abuse (recommended):** store a hash of the KYC ID number and block the same ID from creating multiple accounts.

### 6.4 Installments

- The buyer chooses **Full Payment** or **Installment** (Installment is **online payment only**).
- Frequencies: **Daily, Weekly, Monthly**. Number of installments **N ∈ {3, 6, 9, 12}** (`settings.installment_terms`, Admin-editable), valid for all frequencies.
- **Flat interest, one rate per frequency**, Admin-managed in `interest_rates`. Interest is not tied to the term length.

```
Interest       = Total × rate(frequency)           (Total includes tax and delivery)
Total Payable  = Total + Interest
Installment    = Total Payable ÷ N                 (the LAST installment absorbs the rounding remainder)
Due dates      = start + n days / weeks / months, n = 1..N   (computed from start, so month-ends don't drift)
```

- **Late penalty:** **3% of that installment's amount, applied once**, when it turns overdue (`settings.late_penalty_rate`). It is not repeating. **Amount to pay = installment + penalty.**
- Installment statuses: `unpaid | paid | overdue`.
- Each installment has its own payment proof and Admin confirmation.
- The daily cron is **idempotent**: it only penalizes rows where `penalty_applied_at is null`.

### 6.5 Worked example (use as unit-test vectors)

Order: 2× Red Horse from Seller A (seller price ₱60 → ₱63) plus 1× system item at ₱500.

| Line                   | Amount             |
| ---------------------- | ------------------ |
| Subtotal (63×2 + 500)  | ₱626.00            |
| Tax 12%                | ₱75.12             |
| Delivery (2 stores)    | ₱60.00 (₱30 + ₱30) |
| **Total (0 vouchers)** | **₱761.12**        |

| Buyer's vouchers | Store A      | Store B      | Delivery | Total   | Vouchers used |
| ---------------- | ------------ | ------------ | -------- | ------- | ------------- |
| 10               | ₱0 (voucher) | ₱0 (voucher) | ₱0       | ₱701.12 | 2             |
| 1                | ₱0 (voucher) | ₱30          | ₱30      | ₱731.12 | 1             |
| 0                | ₱30          | ₱30          | ₱60      | ₱761.12 | 0             |

Installment, Monthly, 5%, N = 3, Total ₱761.12:

- Interest ₱38.06 → Total Payable **₱799.18** → **₱266.39 / ₱266.39 / ₱266.40**
- If installment 1 goes overdue: penalty 3% × 266.39 = ₱7.99 → amount to pay **₱274.38**.

---

## 7. Workflows

### 7.1 Selling

```
Register → verify email → pass KYC → set payout account → submit product
→ Admin approves → published in marketplace (rejected: reason + notification)
```

### 7.2 Buying

Visitors can browse before signing in. Buyers who log in build a multi-seller quotation, pick Full Payment or Installment, then submit a purchase request.

```
Login (verified) → Browse → Cart (client only, preview)
→ Request Quotation (multi-product, multi-seller) → choose Full / Installment
→ Quotation generated: unique ref no., PDF download/print, auto-emailed   ← NO stock change, NO voucher used
→ Place Order = Purchase Request submitted (choose payment method: COD or Online; vouchers reserved)
→ SELLER APPROVAL (each seller sees only their own items)
     Accept: qty ≤ available stock → stock RESERVED
     Reject: with a reason
     No response within seller_response_hours (default 48): expires
     (System inventory items: handled by the Admin, auto-accepted if stock is sufficient)
→ ADMIN FINAL APPROVAL
→ ORDER CONFIRMED (transaction created): reserved stock → deducted, vouchers → used,
   installment plan + schedule created (if installment)
→ Payment (COD or Online) → for_delivery → delivered → completed
```

**Purchase request statuses**

```
pending_sellers → pending_admin → approved
       │                 └──────→ rejected
       └→ (a seller rejected or expired) needs_buyer_decision
              → buyer accepts the revised order (without that seller's items)
                → system RECALCULATES subtotal, tax, delivery, interest → pending_admin
              → or buyer cancels → cancelled
```

Also: `cancelled`, `expired`. Any release of reserved stock or vouchers must happen inside the same RPC as the status change.

**Stock rules**

- Seller accepts → `reserved_qty += qty`.
- Admin approves → `reserved_qty -= qty` and `stock -= qty`.
- Reject, cancel, or expire → `reserved_qty -= qty`.
- All of these are RPCs with row locks. **A quotation never touches stock.**

**Order (sub_order) statuses:** `confirmed → for_delivery → delivered → completed` (and `cancelled`). This is deliberately minimal and is not full tracking.

### 7.3 Payments (Option A: the platform collects)

- **The platform (Admin) receives all online payments.** The Admin owns the receiving accounts (QR, GCash, bank) that buyers pay to.
- **Online:**
  ```
  Order confirmed → buyer sees the platform account + exact amount
  → pays in their own app → uploads proof (screenshot + reference no.)  [direct to Supabase Storage]
  → ADMIN confirms or rejects the proof → payment_status = paid → order moves to for_delivery
  ```
  For installments, each installment has its own proof and confirmation.
- **COD (Full Payment only):** the buyer pays the rider on delivery. Riders are **out of scope**: we assume they exist, and there are no rider accounts or module. The Admin marks `for_delivery`, then `delivered + cash collected` (`cod_collected_at`), then `cash remitted` (`cod_remitted_at`). Riders must check the buyer's **ID for 18+** at handover.
- **Seller payouts:** after payment is confirmed, the Admin pays each seller's items to the seller's payout account, records it in `seller_payouts` (amount, method, reference, proof), and the seller is **notified automatically with the proof**. The payout is the seller's own price × qty. The 5% commission stays with the platform.

### 7.4 KYC and face verification

1. Collect birthdate. **Under 18 is blocked** (validated on the client, the server, and a DB check).
2. Upload the front of a valid ID (back optional) → `kyc-private` bucket.
3. **Liveness check in the browser** (MediaPipe Face Landmarker): 3 random challenges in random order from **blink, turn left, turn right**.
4. Selfie frames are saved to `kyc-private`. Status = `pending`.
5. The Admin reviews the ID and selfie side by side, then approves or rejects with a reason. The user is notified by email, push, and in-app.

Known limits: browser-side liveness can be spoofed (video replay), and there is no automatic face-to-ID match (the Admin compares visually). A paid API (e.g. AWS Rekognition) could be added later. Government IDs are stored, so the **Data Privacy Act (RA 10173)** applies: private buckets, signed URLs only, admin-only access, audit logs, and a privacy notice at registration.

---

## 8. Data model (overview)

> **Implemented so far:** `supabase/migrations/20260101000000_init.sql` creates `settings` (seeded), `profiles` (+ new-user trigger, 18+ check, RLS) and the four storage buckets. Every other table below lands in Iteration 1.

**Users and verification**

- `profiles`: id, full_name, birthdate, phone, role, kyc_status, avatar, voucher_claimed
- `addresses`
- `kyc_verifications`: user_id, id_type, id_front_path, id_back_path, selfie_paths, challenges_passed, id_number_hash, status (`pending/approved/rejected`), reviewed_by, reject_reason

**Inventory (separate)**

- `categories`
- `system_inventory`: name, description, price, stock, reserved_qty, status
- `user_inventory`: seller_id, name, description, seller_price, stock, reserved_qty, status (`pending/approved/rejected/unlisted`), reject_reason
- `product_images`: source (`system`/`user`), product_id, path
- `marketplace_listings` (**view**): system items + approved user items, with `display_price = seller_price + commission`

**Quotation, purchase request, transaction (separate)**

- `quotations`: ref_no (e.g. `QT-20250115-0001`), buyer_id, payment_type, frequency, num_installments, subtotal, tax, delivery_fee, vouchers_used, interest, total_payable, status, valid_until, pdf_path, emailed_at
- `quotation_items`: price snapshot: source, product_id, seller_id, name, seller_price, commission_per_unit, unit_price, qty, line_total
- `quotation_sellers`: quotation_id, seller_id, delivery_share, voucher_used
- `purchase_requests`: quotation_id, buyer_id, payment_method (`cod/online`), status, admin_note, reviewed_by
- `purchase_request_sellers`: request_id, seller_id, status (`pending/accepted/rejected/expired`), reason, responded_at, delivery_share, voucher_id
- `transactions` and `transaction_items`
- `sub_orders` (one per seller per transaction): subtotal, tax, delivery_share, status, payment_status, cod_collected_at, cod_remitted_at

**Vouchers**

- `delivery_vouchers`: user_id, status (`available/reserved/used/expired`), source (`welcome`), purchase_request_id, claimed_at, used_at, expires_at

**Installments and payments**

- `interest_rates`: frequency (`daily/weekly/monthly`), rate_percent, is_active
- `installment_plans`: transaction_id, frequency, rate_applied, principal, interest, total_payable, num_installments
- `installments`: plan_id, seq_no, due_date, amount, status (`unpaid/paid/overdue`), penalty_amount (default 0), penalty_applied_at, paid_at
- `payment_accounts`: owner (platform or user), type (`gcash/maya/bank/qr`), account_name, account_number, qr_image_path, is_active
- `payment_proofs`: sub_order_id or installment_id, uploaded_by, image_path, amount, reference_no, status (`submitted/confirmed/rejected`), confirmed_by
- `seller_payouts`: seller_id, sub_order_id, amount, method, reference_no, proof_path, paid_by, paid_at

**System**

- `settings` (single row, Admin-editable):

  | Key                   | Default                 |
  | --------------------- | ----------------------- |
  | tax_rate              | 12                      |
  | delivery_fee          | 60                      |
  | commission_rate       | 5                       |
  | late_penalty_rate     | 3                       |
  | installment_terms     | {3,6,9,12}              |
  | quotation_valid_days  | 7                       |
  | welcome_voucher_count | 10                      |
  | voucher_expiry_days   | null (no expiry)        |
  | seller_response_hours | 48                      |
  | free_delivery_promo   | false (global override) |

- `promos`, `notifications`, `push_subscriptions`, `email_logs`, `audit_logs`

**Storage buckets**

| Bucket           | Visibility            | Use                            |
| ---------------- | --------------------- | ------------------------------ |
| `product-images` | public                | product photos                 |
| `kyc-private`    | private (signed URLs) | IDs and selfies                |
| `payment-proofs` | private               | buyer proofs and payout proofs |
| `quotation-pdfs` | private               | generated PDFs                 |

---

## 9. Notifications

Every event is sent automatically by the system.

| Event                                           | Email            | Push | In-app |
| ----------------------------------------------- | ---------------- | ---- | ------ |
| Registration and email verification             | ✔                |      |        |
| KYC approved / rejected                         | ✔                | ✔    | ✔      |
| Welcome vouchers claimed                        |                  |      | ✔      |
| Product submitted                               | ✔                |      | ✔      |
| Product approved / rejected                     | ✔                | ✔    | ✔      |
| Quotation generated                             | ✔ (PDF attached) |      | ✔      |
| Purchase request submitted                      | ✔                |      | ✔      |
| New order request (to seller)                   | ✔                | ✔    | ✔      |
| Seller accepted / rejected (to buyer)           | ✔                | ✔    | ✔      |
| Buyer must decide (a seller dropped)            | ✔                | ✔    | ✔      |
| Purchase approved / rejected                    | ✔                | ✔    | ✔      |
| Your product was bought (to seller)             | ✔                | ✔    | ✔      |
| Payment proof submitted (to Admin)              | ✔                | ✔    | ✔      |
| Proof confirmed / rejected (to buyer)           | ✔                | ✔    | ✔      |
| Seller payout sent (with proof)                 | ✔                | ✔    | ✔      |
| Installment schedule created                    | ✔                |      | ✔      |
| Payment reminder (3 days before, and due today) | ✔                | ✔    | ✔      |
| Overdue notice (mentions the 3% penalty)        | ✔                | ✔    | ✔      |

Notes:

- The Gmail **alias trick** (`name+tag@gmail.com`) works for _receiving_ only (good for test accounts). It does **not** work as a sender. Use a dedicated Gmail account with an App Password. The limit is about 500 emails/day, and we can switch to Brevo, Resend, or SendGrid later by changing the SMTP env vars only.
- iOS web push works only after the PWA is installed to the home screen (iOS 16.4+).

---

## 10. PWA and offline

- Manifest (`apps/web/src/app/manifest.ts`): name ALAKsan, `display: standalone`, background `#0a0a0a`, theme `#d4af37`, 192/512/maskable icons.
- Icons live in `apps/web/public/icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) and are generated from `public/logo.svg` by `apps/web/scripts/generate-icons.mjs` (`npm run icons`). Re-run it whenever the logo changes.
- Service worker (source `apps/web/src/app/sw.ts`, built by Serwist to `apps/web/public/sw.js`): precache the app shell, navigation fallback (denylist `/api/`), cache-first for public product images, `push` and `notificationclick` handlers, and a `SKIP_WAITING` message for the update flow.
- The PWA is **disabled in dev**. Test with `npm run build`, then `npm run start`.
- Dexie tables: `cachedProducts`, `cart`, `draftListings`, `cachedQuotations`, `syncQueue`.
- **Works offline:** browsing cached products, cart editing, sell-form drafts, and viewing cached quotations.
- **Always requires internet:** quotation generation, purchase requests, approvals, payments, and KYC. Prices and stock are validated by the server.
- HTTPS is required (camera and PWA). Vercel provides it.

---

## 11. Environment variables

Single `.env` at the repo root (never commit it; commit `.env.example`). For the web app, also link or copy the needed values into `apps/web/.env.local` if Next.js does not pick up the root file.

| Variable                                                | Scope                   | Purpose                                                                   |
| ------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------- |
| NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY | browser                 | Supabase client                                                           |
| NEXT_PUBLIC_VAPID_PUBLIC_KEY                            | browser                 | push subscription                                                         |
| SUPABASE_URL, SUPABASE_ANON_KEY                         | server (Nest)           | per-user RLS client                                                       |
| SUPABASE_SERVICE_ROLE_KEY                               | **server only, secret** | admin client (bypasses RLS)                                               |
| SMTP_HOST / PORT / USER / PASS / FROM                   | server                  | Gmail SMTP (465, SSL, App Password)                                       |
| VAPID_PUBLIC_KEY / PRIVATE_KEY / SUBJECT                | server                  | web push                                                                  |
| CRON_SECRET                                             | server                  | protects `/api/cron/*` (Vercel sends it as a Bearer token)                |
| APP_URL                                                 | server                  | links in emails (`http://localhost:3000` locally, the Vercel URL in prod) |

Production: set the same variables in Vercel → Settings → Environment Variables, with Node 22.x.

---

## 12. Local development and deployment

```powershell
npm install        # installs dependencies from the repo root
npm run dev        # Next.js on :3000, Nest served at /api (one process)
npm run api:dev    # Nest alone on :4000 (ts-node, backend debugging only)
npm test           # Vitest (calc) + Jest (Nest)
npm run typecheck  # strict tsc for the whole app
npm run build      # next build + Serwist service worker
npm run start      # production server, use this to test the PWA
npm run icons      # regenerate the PNG PWA icons from public/logo.svg
```

- Health checks: `/api/health` and `/api/health/db`.
- **Vercel:** one project, Framework "Next.js", **Root Directory `.`** (repo root), Node 22.x.
- `vercel.json` sets a daily cron `/api/cron/installments` at `0 0 * * *` (00:00 UTC = 08:00 PH) and a no-cache header on `/sw.js`.
- `next.config.ts`: the Serwist plugin and webpack aliases that stub the unused Nest optional peer modules.
- The catch-all handler `src/pages/api/[...path].ts` must export `config = { api: { bodyParser: false, externalResolver: true } }` and cache the Nest app between requests.
- **Frontend design system (Iteration 0):** one stylesheet (`src/app/globals.css`) holds the tokens, layout primitives and component classes; pages use those classes instead of utility soup. Type is **Bodoni Moda** (display, from bottle-label didones) and **Instrument Sans** (UI, tabular figures for money). Tokens: ink `#0a0a0a`, ink-soft `#141414`, hairline `#2a2a2a`, gold `#d4af37`, gold-soft `#f0d97a`, highlight `#ffd400`, danger `#d92b2b`, plus `danger-soft #f2635c` for red text on black (the base red is only 3:1).
- After each deploy, add the Vercel URL to Supabase → Auth → URL Configuration (Site URL and Redirect URLs).
- **Vercel Hobby is for non-commercial use and allows only daily crons.** A real liquor business needs Pro.

---

## 13. Roadmap (GitHub Project iterations, 2 weeks each)

Board columns: **Backlog → Ready → In progress → In review → Done**, with views for **Current Iteration** (`iteration:@current`) and **Next Iteration** (`iteration:@next`). Custom fields: Module, Priority (P0 to P3), Estimate.

| Iter | Goal                      | Main items                                                                                                                                                                  |
| ---- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Setup                     | Workspaces restructure, Next.js skeleton and theme, Nest skeleton in `packages/api`, **DI spike** (`/api/health` with an injected service), Serwist PWA, Supabase, SMTP, Vercel (root `apps/web`), `packages/shared` + Vitest |
| 1    | Foundation                | Full SQL schema + RLS + storage policies, auth (register with 18+ birthdate, login, email verification, password recovery), profiles, roles, route guards, AuthGuard/AdminGuard, layout |
| 2    | KYC                       | ID upload, liveness (blink / left / right), admin review, ID-hash duplicate check                                                                                           |
| 3    | Inventory                 | System inventory CRUD, user submissions, admin approval, `marketplace_listings`, payout account requirement                                                                 |
| 4    | Marketplace and cart      | Browse and search, product page, Dexie cart, payment account settings, welcome voucher pop-up                                                                               |
| 5    | Quotation                 | Calc engine (`pricing.ts`, `installment.ts`) + tests, vouchers in calc, ref no., PDF, email                                                                                 |
| 6    | Purchase workflow         | Request, seller approval, buyer-decision flow, admin approval RPC, stock reservation, transactions, sub_orders                                                              |
| 7    | Payments and installments | Proof upload, admin confirm, COD flow, schedules, Vercel Cron, 3% penalty, reminders, seller payouts                                                                        |
| 8    | Admin dashboard           | Reports, settings page (all editable values), monitoring                                                                                                                    |
| 9    | PWA polish                | Offline sync, push notifications, install prompt, update prompt                                                                                                             |
| 10   | Hardening                 | RLS audit, rate limits, testing, deployment review                                                                                                                          |

**Status:** stack changed to Next.js + Nest.js (TypeScript). Iteration 0 setup is implemented on branch `feature/0-backend-setup` — see section 17 for exactly what exists and what is verified. Iteration 1 (full schema + auth + route guards) is next.

---

## 14. Decision log

| Topic          | Decision                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack          | **Next.js (App Router) + Nest.js, TypeScript**, npm-workspaces monorepo, **ONE Vercel deployment** (Nest served through a Next.js `/api` catch-all). Replaces Vite + Express (JS). Reason: team decision. |
| Scheduled jobs | Vercel Cron endpoints, not `@nestjs/schedule` (serverless).                                                                                                                           |
| Region and age | Philippines, PHP, 18+                                                                                                                                                                 |
| Verification   | ID upload + live selfie challenge + Admin review. Sellers need no extra business verification.                                                                                        |
| Commission     | 5% **added on top** of the seller's price (₱60 shows as ₱63). The seller keeps ₱60.                                                                                                   |
| Tax            | 12%, tax-exclusive, Admin-editable                                                                                                                                                    |
| Delivery       | ₱60 default (editable), once per quotation, split per store, global free-delivery promo kept                                                                                          |
| Vouchers       | 10 per new user (editable), pop-up on first login, one per store, no expiry                                                                                                           |
| Interest       | Flat, per frequency (daily/weekly/monthly), Admin-set. Terms 3/6/9/12.                                                                                                                |
| Late penalty   | 3% of the installment, one-time                                                                                                                                                       |
| Approval       | Seller approves own items → Admin final approval. If a seller drops out, the buyer decides.                                                                                           |
| Stock          | Reserved at seller accept, deducted at admin approval, released on reject/cancel/expiry. Quotation never touches stock.                                                               |
| Payments       | **Option A:** the platform collects online payments. COD is Full Payment only. The Admin records everything manually and pays sellers out.                                            |
| Riders         | Out of scope. Assumed to exist. No rider module.                                                                                                                                      |
| Email          | Gmail SMTP with a dedicated account and App Password                                                                                                                                  |
| Notifications  | Email + web push + in-app                                                                                                                                                             |
| Fulfillment    | Minimal statuses only: confirmed → for_delivery → delivered → completed                                                                                                               |
| Nest in Next   | Nest boots once per serverless instance via `packages/api/src/server.ts` (`ExpressAdapter`, `bodyParser: false`, global prefix `/api`). DI uses explicit tokens, not decorator metadata. |
| Nest + webpack | Nest is bundled (not externalized). `@nestjs/websockets/socket-module` and `@nestjs/microservices/microservices-module` are aliased to an empty module because ALAKsan is HTTP-only. |
| Dependencies   | Pinned to stable majors: TypeScript 5.9, Next 15, React 19, Nest 11, Jest 29, Vitest 3. Not the latest majors, so ts-jest, Serwist and Nest decorators stay supported. |
| Landing page   | The homepage is now a buyer-facing storefront: promo carousel, swipe deck, product shelf, and a client slide-over cart. Quotations remain an Iteration 5 feature.                          |

---

## 15. OPEN items (do not assume; ask)

1. **Delivery fee revenue:** who receives the collected delivery fee (platform or rider/courier)? Does it appear in the seller payout? (Currently assumed: it stays with the platform.)
2. **Seller payout timing:** with installments, is the seller paid after the **full** amount is collected or **per installment**? (Currently assumed: after full payment of the sub-order, or after COD remittance.)
3. **Tax on payouts:** the seller payout is the seller's price × qty only. Tax handling and BIR/VAT compliance are a business and accounting decision.
4. **Voucher distribution on partial approval:** when a seller drops out and the order is recalculated, voucher use is recomputed (decided in principle; edge cases to test).
5. **Legal and compliance:** local liquor-selling permits and ordinances, and Data Privacy Act registration, are the business owner's responsibility. Add legal copy (Terms, Privacy Notice, responsible-drinking notice) before launch.
6. **Branding:** the logo is still the placeholder SVG and the final palette values are unconfirmed, but the design system (tokens, type, components) now lives in `apps/web/src/app/globals.css`; changing the tokens there updates the whole UI.
7. **RESOLVED (Iteration 0).** Nest DI works inside Next. `packages/api/src/server.ts` creates the app with `ExpressAdapter` and `bodyParser: false`, the catch-all forwards the raw Node request, and every injected provider uses explicit `@Inject(TOKENS.*)` so nothing depends on emitted decorator metadata. Verified with a production build and a live `GET /api/health` (see 17).
8. **RESOLVED (Iteration 0) for the webpack build.** `next build` runs on webpack (not Turbopack and not `next build --turbopack`), and `@serwist/next` bundles `src/app/sw.ts` to `public/sw.js`. The PWA stays disabled in dev. If the project ever moves to Turbopack builds, this must be re-checked.
9. **pdfkit on Vercel:** still open. pdfkit is not installed yet; add `outputFileTracingIncludes` for its font files together with the PDF module (Iteration 5).

---

## 16. Instructions for AI assistants

- Read this whole file before generating code. Use **TypeScript (strict)**, Next.js App Router, and Nest.js. **Do not reintroduce Vite or a standalone Express app.**
- Follow the folder structure in section 3. Put shared math in `packages/shared` and **write Vitest tests first** using the vectors in section 6.5.
- Never use floats for money. Use integer centavos in TypeScript and `numeric(12,2)` in SQL.
- Any operation that changes stock, vouchers, transactions, or installments must be a **Postgres RPC** that runs atomically, never several separate client calls.
- Never trust the client's prices or totals. Recompute in Nest.
- Every Nest controller must use `AuthGuard` (and `AdminGuard` where needed) and verify ownership. The service-role client bypasses RLS.
- Never use `@nestjs/schedule` or long-running background work. Use Vercel Cron endpoints and keep them idempotent.
- Every new table needs **RLS policies** and an index plan. Every new migration goes in `supabase/migrations/`.
- Never send files through Nest. Use direct Supabase Storage uploads.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or any non-`NEXT_PUBLIC_` variable to the client. Client components must not import `@alaksan/api`.
- Do not deduct stock or use vouchers when a quotation is generated.
- Keep emails, push, and in-app notifications automatic for every event in section 9.
- If a requirement is in the OPEN list, ask before implementing.
- When a decision changes, update this file in the same PR.

---

## 17. Implementation status (Iteration 0, backend role)

Branch: `feature/0-backend-setup`. Owner: Backend Developer.

### Done

| Area | What exists |
| ---- | ----------- |
| Repo | single Next.js app flattened to the repo root: one `package.json`, one lockfile, one build, one Vercel project (Root Directory `.`) |
| `src/lib/calc` | `money.ts` (integer centavos, half-up rounding, ₱ formatting), `pricing.ts` (commission, tax, delivery split, voucher-aware quotation totals), `installment.ts` (flat interest, 3/6/9/12 terms, last-installment remainder, start-anchored due dates, 3% one-time penalty) + 21 Vitest tests built on the vectors in 6.5 |
| `src/nest` | Nest 11 skeleton: `AppModule`, `LibModule` (Supabase + mailer, injected by explicit `TOKENS`), `HealthModule` (`/health`, `/health/db`), `CronModule` (`/cron/installments` GET+POST), `AuthGuard`, `AdminGuard`, `CronSecretGuard`, `@CurrentUser()`, `env.ts`, `server.ts` (serverless bootstrap), `main.ts` (standalone :4000), Jest spec |
| `src/app` | Next 15 App Router skeleton: root layout, themed landing page (black/gold/yellow/red, 18+ notice), `manifest.ts`, Serwist `sw.ts` + `/offline` fallback; `pages/api/[...path].ts` catch-all (Nest, `bodyParser: false`), `lib/api.ts` client helper, `lib/supabase.ts` browser client, `vercel.json` (daily cron + `/sw.js` headers) |
| Frontend design | `globals.css` design system (tokens, type scale, buttons, header, cart drawer, promo carousel, shelf grid, swipe deck, footer), Bodoni Moda + Instrument Sans via `next/font`, sticky masthead, skip link, visible focus, reduced-motion handling. Landing page is now a buyer-facing storefront: promo carousel, swipe deck (right = add to cart, left = skip), product shelf grid with search/category filters, and a client slide-over cart. A quotation slip demo is no longer on the landing page; quotations remain an Iteration 5 feature. |
| Storefront work | `src/data/products.ts`, `store-provider.tsx`, `promo-carousel.tsx`, `product-shelf.tsx`, `swipe-deck.tsx`, `cart-button.tsx` added; `page.tsx`, `site-header.tsx`, `site-footer.tsx`, `globals.css` updated to the storefront. Cart is client only (localStorage key `alaksan.cart.v1`) and totals use `buildQuote` from `@/lib/calc`. |
| Supabase | `supabase/migrations/20260101000000_init.sql`: `settings` (seeded with the 10 defaults), `profiles` (new-user trigger, 18+ check, RLS policies, indexes), four storage buckets |
| Docs | `.env.example` with every variable from section 11, README with setup/scripts for the new stack, this status section |

### Verified

- `npm test` → Vitest 21/21 (calc engine) + Jest 3/3 (Nest health service) pass.
- `npm run typecheck` → 0 errors across the whole app.
- `npm run build` → Next production build succeeds, including the Serwist service worker.
- `next start` + live checks: `GET /api/health` → 200 with the injected service; `GET /api/health/db` → 503 (no Supabase env configured locally, as expected); `GET /api/cron/installments` → 503 (`CRON_SECRET` unset in production mode, as expected); unknown `/api/*` → 404; `/`, `/manifest.webmanifest`, `/sw.js`, `/icons/icon-192.png`, `/icons/icon-maskable-512.png`, `/offline` → 200.
- Layout measured in the browser at 360, 768 and 1280 px: no horizontal overflow, one column below 62rem and two columns above, header collapses to the menu button, slip toggle returns ₱799.18 / ₱266.39 / ₱38.06 / ₱7.99 for the 6.5 vector.

### Not done / next

- Iteration 1: full schema + RLS + RPCs + storage policies, auth flows (register with 18+ birthdate, verification, recovery), profiles and route guards on the web side.
- PWA icons are real PNGs generated from the placeholder `logo.svg`; the logo itself and the final palette values are still placeholders (OPEN item 6).
- Frontend routes beyond the landing and offline pages (auth, marketplace, cart, quotation builder) are still Iterations 1 to 4; the header links only to on-page sections until those routes exist.
- `client/` (legacy Vite prototype) has been deleted; the storefront now lives in `src/app` and `src/components`.
- `apply_installment_penalties` RPC is not deployed yet, so the cron job reports `skipped` until Iteration 7.
- Vercel project, Supabase project and Gmail SMTP are not configured in this repo (owner credentials required).
