# Team
Name: **ARCHIE BALTAZAR**  |  GitHub: **ItsFixMoch**  |  Role: **Product Owner**<br>
### Does not Code
Name: **CHIN JUNEA ACCAD**  |  GitHub: **zxinjn**  |  Role: **QA**<br>
Name: **GABRIEL CARLOS FABIAN**  |  GitHub: **gcfabian0308**  |  Role: **QA**<br>
### Developer
Name: **CLINT KELVIN IGNACIO**  |  GitHub: **clintkelvin**  |  Role: **Frontend Developer**<br>
Name: **MARK JAMES GAPI**  |  GitHub: **mj0697678-bit**  |  Role: **Backend Developer**<br>

# ALAKsan
**ALAKsan** is an online liquor marketplace that connects customers with authorized liquor sellers. It provides a convenient platform for browsing, buying, and selling alcoholic beverages, featuring product listings, inventory management, order processing, and secure transactions, with an emphasis on responsible alcohol retailing and verification.

The stack, business rules, schema and conventions live in [`docs/context.md`](docs/context.md). Read it before writing code.

## Repository layout

```
src/                Single Next.js application (App Router) + Nest.js backend
  app/              Next.js App Router pages, layouts, manifest.ts, sw.ts
  components/       Shared UI components (header, footer, cart, shelf, swipe deck)
  data/             Storefront sample data (products.ts)
  lib/              Shared utilities: calc (money/pricing/installments), api.ts, supabase.ts
  nest/             Nest.js backend — server-only, NOT imported by client components
  tests/            Unit + integration specs
public/            Static assets (logo.svg, icons/, images/)
scripts/            Maintenance scripts (generate-icons.mjs)
supabase/           SQL schema for Supabase
docs/              context.md + architecture/api/deployment/development docs
```

## Setup

1. Install Node.js 22 LTS from [nodejs.org](https://nodejs.org/).
2. Copy `.env.example` to `.env` in the project root and fill in Supabase / SMTP / cron values.
3. Run `npm install` in the project root.
4. Apply `supabase/migrations/*.sql` to your Supabase project (Supabase CLI or SQL editor).
5. Start the app with `npm run dev` and open http://localhost:3000.

## Scripts (run from the project root)

| Command             | What it does                                                        |
| ------------------- | ------------------------------------------------------------------- |
| `npm run dev`       | Next.js on :3000; Nest is served at `/api/*` by the catch-all route  |
| `npm run build`     | Production build (`next build`, plus the Serwist service worker)     |
| `npm run start`     | Production server — use this to test the PWA                         |
| `npm test`          | Vitest (calc engine) + Jest (Nest)                                   |
| `npm run typecheck` | Strict TypeScript check of the whole app                             |

Health checks: `GET /api/health` and `GET /api/health/db`.

## Backend smoke check

The Nest API is served through the Next.js catch-all Pages API route `src/pages/api/[...path].ts`, which bootstraps the cached Nest handler from `src/nest/server.ts` (global prefix `/api`, `bodyParser: false`) and forwards every `/api/*` request to it.

Local smoke check (run from the repo root, after `npm install`):

```bash
npm run build && npm run start   # or: npm run dev
curl -s http://localhost:3000/api/health
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health/db
```

Expected local results:

- `GET /api/health` → `200` with `{"status":"ok","service":"alaksan-api",...}` (Nest boots through the catch-all).
- `GET /api/health/db` → `200` once the database is reachable; `503` with `"Supabase is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"` while the local Supabase env vars are missing.
- `GET /api/unknown` → `404` (Nest owns the 404, so the catch-all forwarding works).

Deploy / local dev split (confirmed):

- **Production (Vercel):** the serverless catch-all is the real production path — one Vercel project (Root Directory `apps/web`, source files outside the root on); crons via `vercel.json`.
- **Local dev:** `npm run dev` (Next on :3000) serves `/api/*` through the same catch-all — the expected local flow.
- **`npm run api:dev`:** standalone Nest debug server (`packages/api/src/main.ts`) on :4000 — debugging only, not the path used by the web app or Vercel.

Minimum local setup for `/api/health/db` to pass:

1. Apply the starter migration first: `supabase/migrations/20260101000000_init.sql` (creates the `settings` table the health check queries). Apply via the Supabase CLI (`supabase db push`) or the SQL editor.
2. Set the smallest set of server env vars in `.env`: `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (the health check uses the admin/service client).
3. Re-run the smoke check; `GET /api/health/db` returns `200 {"status":"ok","database":"supabase","latencyMs":N}` when the migration is applied and the project is reachable.

A live Supabase project (owner credentials) is required for the database check to go green.

## Backend notes

- Nest receives raw requests: the catch-all sets `bodyParser: false`.
- Every controller must use `AuthGuard`, plus `AdminGuard` where needed. The service-role Supabase client bypasses RLS, so verify ownership in the service.
- Money is integer centavos (`src/lib/calc`) and `numeric(12,2)` in the database. Never floats.
- Stock, voucher, transaction and installment changes belong in Postgres RPC functions, not in controller code.
- Scheduled work is a Vercel Cron call to `/api/cron/*`, guarded by `CRON_SECRET`; never `@nestjs/schedule`.
