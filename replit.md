# ALIS — Aegis Liquidity Intelligence System

A full-stack predictive AI platform for bank liquidity analysis, risk scoring, and survival forecasting.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Clerk auth middleware
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite + Tailwind CSS (dark command-center theme)
- Auth: Clerk (Replit-managed, appId: app_3DnGa5w4Ss8YD8kgT1unKVxW7me)
- Charts: Recharts
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas
- `lib/db/src/schema/` — Drizzle table definitions (financial_data, predictions, risk_assessments, insights, scenarios, alerts)
- `artifacts/api-server/src/lib/liquidityEngine.ts` — core computation engine (Layers 2-7)
- `artifacts/api-server/src/routes/` — all API route handlers
- `artifacts/alis/src/pages/` — all frontend pages

## Architecture: 8-Layer Intelligence System

1. **Layer 1 — Data Input**: `/api/financial-data` — daily deposit/withdrawal/balance ingestion
2. **Layer 2 — Data Processing**: `liquidityEngine.processFinancialData()` — rolling averages, net flow
3. **Layer 3 — Prediction Engine**: `/api/predictions/generate` — 30-day time-series forecast with 95% CI bands
4. **Layer 4 — Risk Engine**: `/api/risk/current` — 0-100 risk scoring, LCR ratio, anomaly detection
5. **Layer 5 — Survival Engine**: `/api/survival` — burn rate, doomsday clock, liquidity runway
6. **Layer 6 — Insights/AI Advisor/Panic Detection**: `/api/insights/generate`, `/api/panic-detection`
7. **Layer 7 — Stress Simulation**: `/api/scenarios/:id/simulate` — what-if contagion/bank-run modeling
8. **Layer 8 — Dashboard**: `/api/dashboard/summary`, `/api/dashboard/trends`, `/api/dashboard/alerts`

## Product

ALIS is a bank liquidity intelligence platform for risk officers. After signing up with Clerk auth, users can:
- Ingest daily financial records (or load a demo dataset)
- View a real-time Command Center dashboard with KPIs and trend charts
- Run risk assessments with LCR ratio and anomaly detection
- View the Survival Timeline with a doomsday clock
- Generate 30-day balance forecasts with confidence bands
- Get AI-driven insights and panic detection reports
- Run stress scenarios (bank runs, contagion, rate shocks)

## User preferences

- Dark command-center UI theme (navy/dark blue + cyan primary)
- All monetary values shown in abbreviated format (K/M/B)

## Gotchas

- `recordDate` from Zod/Orval is typed as `Date` (from `zod.coerce.date()`), must convert to ISO string before Drizzle insert
- API routes use Clerk `getAuth()` — userId from `auth?.sessionClaims?.userId || auth?.userId`
- `/api/panic-detection` delegates to insights router's `/panic` sub-route
- Run `pnpm run typecheck:libs` to rebuild lib declarations before running `pnpm --filter @workspace/api-server run typecheck`
- The `date()` columns in Drizzle accept strings, not Date objects

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
