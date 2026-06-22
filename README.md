<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="artifacts/alis/public/logo.svg">
    <img alt="ALIS Logo" src="artifacts/alis/public/logo.svg" width="420" />
  </picture>
</p>

<h1 align="center">Aegis Liquidity Intelligence System</h1>

<p align="center">
  <strong>AI-powered bank liquidity forecasting, risk assessment & survival analytics</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-api-reference">API Reference</a>
</p>

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=white" alt="React"/>
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Drizzle_ORM-C5F74F?logo=drizzle&logoColor=black" alt="Drizzle ORM"/>
  <img src="https://img.shields.io/badge/pnpm-8.15-F69220?logo=pnpm&logoColor=white" alt="pnpm"/>
  <img src="https://img.shields.io/badge/PM2_Run_Badge-DEPLOYED-00e5ff?style=for-the-badge&labelColor=0a1628&color=00e5ff" alt="Deployed Status"/>
</p>

<br/>

---

## ✦ Overview

**ALIS (Aegis Liquidity Intelligence System)** is a full-stack predictive AI platform purpose-built for **bank liquidity risk officers**. It transforms raw financial data into actionable intelligence through an 8-layer engine that forecasts cash positions, detects anomalies, runs stress scenarios, and tracks survival timelines — all in a dark command-center UI.

> **Every major bank failure in history was predictable days — sometimes weeks — in advance. ALIS surfaces those signals before they become crises.**

---

## ✦ Features

### 🔮 Predictive Forecasting
- **30-day balance forecasts** with 95% confidence interval bands
- Linear regression + seasonality-trend detection
- Visual trend direction indicators (improving / stable / declining / critical)

### ⚠️ Risk Engine
- **0–100 risk scoring** with multi-factor weighting (survival horizon, LCR, net flow, balance adequacy)
- **Liquidity Coverage Ratio (LCR)** calculation per regulatory standards
- **Anomaly detection** — identifies withdrawal spikes and declining net-flow trends

### 📊 Survival Timeline
- **Doomsday clock** — days until cash balance hits zero
- Daily net burn rate calculation
- Gamified **liquidity health score** (0–100)
- Survival status classification: SAFE → WARNING → CRITICAL → CRISIS

### 💡 AI Insights & Panic Detection
- Intelligent alerts categorized by severity (INFO / WARNING / HIGH / CRITICAL)
- **Panic detection** — early-warning bank-run signals through withdrawal pattern analysis
- Advisor recommendations with suggested actions

### 🧪 Stress Simulation
- **What-if scenario modeling** — bank runs, market crashes, contagion events
- Configurable parameters: withdrawal multipliers, deposit reductions, interest rate shocks
- Survival-day projection under stressed conditions

### 📈 Command Center Dashboard
- Real-time KPI summary (deposits, withdrawals, net flow, current balance)
- Interactive trend charts with 7-day rolling averages
- Active anomaly alert feed
- All monetary values in abbreviated format (K / M / B)

### 🔐 Security & Authentication
- **Clerk-powered authentication** with multi-session support
- Query-client cache invalidation on user switch
- Session management with sign-out

---

## ✦ Architecture

ALIS implements an **8-layer intelligence pipeline** that processes data sequentially through increasingly sophisticated analytical stages:

```
┌─────────────────────────────────────────────────────────────────┐
│                      LAYER 8: DASHBOARD                         │
│       /api/dashboard/summary  /trends  /alerts                  │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 7: STRESS SIMULATION                 │
│       /api/scenarios/:id/simulate — bank-run, contagion, etc.   │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 6: INSIGHTS & PANIC                  │
│       /api/insights/generate  /panic-detection                  │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 5: SURVIVAL ENGINE                   │
│       /api/survival — burn rate, doomsday clock, runway         │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 4: RISK ENGINE                       │
│       /api/risk — 0-100 scoring, LCR ratio, anomaly detection   │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 3: PREDICTION ENGINE                 │
│       /api/predictions/generate — 30-day forecast, confidence   │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 2: DATA PROCESSING                   │
│       Rolling averages, net flow computation, trend filtering   │
├─────────────────────────────────────────────────────────────────┤
│                      LAYER 1: DATA INPUT                        │
│       /api/financial-data — daily deposit/withdrawal ingestion  │
└─────────────────────────────────────────────────────────────────┘
```

Each layer is independently testable, and the output of one feeds naturally into the next — much like a refinery pipeline.

### Data Flow

```
User Input ──→ Layer 1 (Ingestion) ──→ PostgreSQL (Drizzle ORM)
                        │
                        ▼
                Layer 2 (Processing) ──→ Rolling Trends
                        │
                        ▼
            ┌───────────┼───────────┐
            ▼           ▼           ▼
      Layer 3      Layer 4      Layer 5
    (Forecast)    (Risk)      (Survival)
            │           │           │
            └───────────┼───────────┘
                        ▼
                  Layer 6 (Insights)
                        │
                  Layer 7 (Scenarios)
                        │
                  Layer 8 (Dashboard)
                        │
                   React UI ──→ Risk Officer
```

---

## ✦ Tech Stack

### Core
| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js 24 |
| **Language** | TypeScript 5.9 |
| **Package Manager** | pnpm (workspace monorepo) |
| **Build** | esbuild (CJS bundles) |

### Backend
| Component | Technology |
|-----------|-----------|
| **API Framework** | Express 5 |
| **Auth** | Clerk (Express middleware + React SDK) |
| **Validation** | Zod v4, `drizzle-zod` |
| **Database** | PostgreSQL via Drizzle ORM |
| **Logging** | Pino + pino-http |

### Frontend
| Component | Technology |
|-----------|-----------|
| **UI Library** | React 19.1 |
| **Build Tool** | Vite 7 + esbuild |
| **Styling** | Tailwind CSS 4 (`tw-animate-css`) |
| **Components** | Radix UI primitives + shadcn/ui |
| **Charts** | Recharts |
| **Routing** | Wouter (hash-less SPA routing) |
| **Data Fetching** | TanStack React Query |
| **Animation** | Framer Motion |
| **Icons** | Lucide React |
| **Theme** | Dark command-center (navy + cyan) |

### API Codegen
| Component | Technology |
|-----------|-----------|
| **Spec** | OpenAPI 3.1 |
| **Client Gen** | Orval → React Query hooks |
| **Schema Gen** | Orval → Zod schemas |
| **Client Package** | `@workspace/api-client-react` |

---

## ✦ Getting Started

### Prerequisites

- **Node.js** 24+
- **pnpm** 8.15+ (`npm install -g pnpm`)
- **PostgreSQL** database (with DATABASE_URL)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Syed-Aadil-Sameer-M/AegisFlow-Bank_Liquidity_Health_Analyser.git
cd Liquidity-Forecaster

# 2. Install all dependencies (workspaces resolved automatically)
pnpm install

# 3. Set up environment variables
export DATABASE_URL="postgresql://user:pass@host:5432/alis"
export CLERK_SECRET_KEY="sk_..."
export CLERK_PUBLISHABLE_KEY="pk_..."
export VITE_CLERK_PUBLISHABLE_KEY="pk_..."
export SESSION_SECRET="..."
export PORT=5000

# 4. Push database schema
pnpm --filter @workspace/db run push

# 5. (Optional) Generate API client code from spec
pnpm --filter @workspace/api-spec run codegen

# 6. Start the API server
pnpm --filter @workspace/api-server run dev
```

The API server starts on **port 5000**.

### Frontend Dev Server

```bash
# From the workspace root, run the frontend
pnpm --filter @workspace/alis run dev
```

The frontend dev server starts on **port 5173** with hot-module reload.

### Full Typecheck

```bash
pnpm run typecheck
```

### Build All Packages

```bash
pnpm run build
```

---

## ✦ Project Structure

```
Liquidity-Forecaster/
├── artifacts/                          # Runnable applications
│   ├── alis/                          # Frontend (React + Vite)
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── layout/           # AppLayout, Sidebar
│   │   │   │   └── ui/               # 50+ shadcn UI components
│   │   │   ├── hooks/                # use-mobile, use-toast
│   │   │   ├── lib/                  # queryClient, utils
│   │   │   ├── pages/
│   │   │   │   ├── Dashboard.tsx     # Command Center (Layer 8)
│   │   │   │   ├── Risk.tsx          # Risk Engine (Layer 4)
│   │   │   │   ├── Survival.tsx      # Survival Timeline (Layer 5)
│   │   │   │   ├── Predictions.tsx   # Forecasting (Layer 3)
│   │   │   │   ├── Insights.tsx      # AI Insights (Layer 6)
│   │   │   │   ├── Scenarios.tsx     # Stress Tests (Layer 7)
│   │   │   │   ├── DataInput.tsx     # Data Entry (Layer 1)
│   │   │   │   ├── Home.tsx
│   │   │   │   └── not-found.tsx
│   │   │   ├── App.tsx              # Root with Clerk auth + routing
│   │   │   ├── main.tsx             # Entry point
│   │   │   └── index.css            # Tailwind theme + CSS layers
│   │   └── public/                  # Static assets
│   │
│   ├── api-server/                   # Backend (Express)
│   │   └── src/
│   │       ├── index.ts             # Server entry (port binding)
│   │       ├── app.ts               # Express app setup + middleware
│   │       ├── lib/
│   │       │   ├── liquidityEngine.ts  # Core engine (Layers 2-7)
│   │       │   └── logger.ts          # Pino logger
│   │       ├── middlewares/
│   │       │   └── clerkProxyMiddleware.ts
│   │       └── routes/
│   │           ├── index.ts         # Route aggregator
│   │           ├── dashboard.ts     # Layer 8
│   │           ├── predictions.ts   # Layer 3
│   │           ├── risk.ts          # Layer 4
│   │           ├── survival.ts      # Layer 5
│   │           ├── insights.ts      # Layer 6
│   │           ├── scenarios.ts     # Layer 7
│   │           ├── financialData.ts # Layer 1
│   │           └── health.ts       # Health check
│   │
│   └── mockup-sandbox/              # Design prototyping playground
│
├── lib/                              # Shared packages
│   ├── api-spec/                     # OpenAPI 3.1 spec + Orval config
│   │   ├── openapi.yaml             # ★ Source of truth for API contract
│   │   └── orval.config.ts
│   ├── api-client-react/            # Generated React Query hooks
│   │   └── src/generated/           # Orval output — do not edit manually
│   ├── api-zod/                      # Generated Zod schemas
│   │   └── src/generated/           # Orval output — do not edit manually
│   └── db/                          # Database schema + client
│       ├── drizzle.config.ts
│       └── src/
│           ├── index.ts             # Drizzle client export
│           └── schema/              # Table definitions
│               ├── financialData.ts # Layer 1 storage
│               ├── predictions.ts   # Layer 3 storage
│               ├── riskAssessments.ts # Layer 4 storage
│               ├── insights.ts      # Layer 6 storage
│               ├── scenarios.ts     # Layer 7 storage
│               └── alerts.ts        # Layer 8 storage
│
├── scripts/                          # Utility scripts
├── attached_assets/                  # Design assets
└── pnpm-workspace.yaml              # Workspace configuration
```

---

## ✦ API Reference

All endpoints are prefixed with `/api` and authenticated via Clerk.

| Method | Endpoint | Layer | Description |
|--------|----------|-------|-------------|
| `GET` | `/healthz` | — | Health check |
| `GET` | `/financial-data` | L1 | List ingested records |
| `POST` | `/financial-data` | L1 | Ingest a new record |
| `GET` | `/financial-data/{id}` | L1 | Get specific record |
| `DELETE` | `/financial-data/{id}` | L1 | Delete a record |
| `GET` | `/predictions` | L3 | Get latest forecast |
| `POST` | `/predictions/generate` | L3 | Generate new 30-day forecast |
| `GET` | `/risk` | L4 | List risk assessments |
| `GET` | `/risk/current` | L4 | Current risk + LCR ratio |
| `GET` | `/survival` | L5 | Survival timeline |
| `GET` | `/insights` | L6 | List AI insights |
| `POST` | `/insights/generate` | L6 | Generate new insights |
| `GET` | `/panic-detection` | L6 | Bank-run signal detection |
| `GET` | `/scenarios` | L7 | List stress scenarios |
| `POST` | `/scenarios` | L7 | Create scenario |
| `POST` | `/scenarios/{id}/simulate` | L7 | Run simulation |
| `DELETE` | `/scenarios/{id}` | L7 | Delete scenario |
| `GET` | `/dashboard/summary` | L8 | KPI summary |
| `GET` | `/dashboard/trends` | L8 | Trend chart data |
| `GET` | `/dashboard/alerts` | L8 | Active anomaly alerts |

> Full schema details in [`lib/api-spec/openapi.yaml`](./lib/api-spec/openapi.yaml).

---

## ✦ Development

### Commands Reference

```bash
pnpm run typecheck              # Full typecheck across all packages
pnpm run build                  # typecheck + build all packages
pnpm -w run typecheck:libs      # Rebuild lib declarations only
pnpm --filter @workspace/api-server run dev    # API server (port 5000)
pnpm --filter @workspace/alis run dev          # Frontend (port 5173)
pnpm --filter @workspace/api-spec run codegen  # Regenerate API client + Zod schemas
pnpm --filter @workspace/db run push           # Push DB schema (dev)
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `CLERK_SECRET_KEY` | ✅ | Clerk API secret |
| `CLERK_PUBLISHABLE_KEY` | ✅ | Clerk publishable key |
| `VITE_CLERK_PUBLISHABLE_KEY` | ✅ | Clerk key for frontend |
| `SESSION_SECRET` | ✅ | Session encryption secret |
| `PORT` | ⬜ | Server port (default: 5000) |

### UI Theme

ALIS uses a **dark command-center aesthetic**:
- **Background**: Navy-black (`hsl(225, 50%, 6%)`)
- **Primary accent**: Cyan (`hsl(185, 100%, 40%)`)
- **Cards**: Slightly lighter (`hsl(225, 40%, 9%)`)
- **Borders**: Subtle blue-gray (`hsl(215, 25%, 20%)`)

---

## ✦ Key Design Decisions

- **Monorepo with pnpm workspaces** — clean separation between frontend, backend, and shared libraries with strict dependency control
- **OpenAPI-first** — `openapi.yaml` is the single source of truth; client code and Zod schemas are generated via Orval, never hand-written
- **Zod v4 for validation** — shared between frontend form validation and backend request parsing, ensuring type consistency across the wire
- **Drizzle ORM** — type-safe SQL with full TypeScript inference, avoiding the overhead of a heavyweight ORM while retaining composable queries
- **Clerk authentication** — handles multi-tenancy with `userId` scoping on all data access, cache-invalidation on user switch
- **8-layer architecture** — each analytical stage is its own module in `liquidityEngine.ts`, independently testable and replaceable
- **Dark UI with Radix primitives** — accessible, composable headless components with a custom dark theme optimized for extended monitoring sessions

---

## ✦ License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details (if present).

---

<p align="center">
  <sub>Built with React 19 · Express 5 · Drizzle ORM · Tailwind CSS 4 · Clerk · Recharts</sub>
  <br/>
  <sub>© 2025 AegisFlow — Bank Liquidity Health Analyser</sub>
</p>
