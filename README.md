# Exness Trading Platform

A real-time cryptocurrency trading platform built as a Turborepo monorepo — web and mobile clients, an in-memory matching engine, Redis-stream-driven services, and a cost-first Cloudflare deployment (Workers + Containers, Convex, Upstash) managed by Terraform and GitHub Actions.

For the feature folder map and file boundaries, see the [code structure guide](docs/CODE_STRUCTURE.md). For naming rules, see the [naming guide](docs/NAMING_CONVENTIONS.md). Each workspace also has its own README.

## 🏗️ System Architecture

![Exness Architecture](packages/assets/ExnessArchitecture.png)

**How data flows through the system:**

1. **Live market data** — web and mobile clients stream bid/ask prices directly from Binance bookTicker WebSockets
2. **Order placement** — the Backend API (a Cloudflare Worker) forwards trade requests to the Engine over HTTP through a Durable Object
3. **Execution** — the Engine (an always-on Cloudflare Container) fills orders in memory at its own live Binance quote (the bid/ask a client sends is only the price the user saw, checked against their slippage tolerance; quotes older than 10 s are refused); margin and open positions are committed to Convex in one transaction
4. **Risk monitoring** — the Engine subscribes to Binance bookTicker streams for execution prices and to trigger stop-loss / take-profit
5. **Persistence** — the Engine publishes trade events to an Upstash Redis stream; the trade persistence worker consumes them (consumer group, at-least-once) and writes trade history to Convex. On restart the Engine reloads users and open positions from Convex
6. **Historical data** — candle/chart data is fetched on-demand from the Binance Kline API

## 🖥️ Web UI

<p align="center">
  <img src="packages/assets/images/WebImage1.png" alt="Web UI — trading dashboard" width="49%" />
  <img src="packages/assets/images/WebImage2.png" alt="Web UI — order management" width="49%" />
</p>

## 📱 Mobile UI

<p align="center">
  <img src="packages/assets/images/MobileImage1.png" alt="Mobile UI — trade screen" width="32%" />
  <img src="packages/assets/images/MobileImage2.png" alt="Mobile UI — crypto detail" width="32%" />
  <img src="packages/assets/images/MobileImage3.png" alt="Mobile UI — wallet" width="32%" />
</p>

## 🎥 Demo Video

<table>
  <tr>
    <th>Web demo</th>
    <th>Mobile demo</th>
  </tr>
  <tr>
    <td width="50%">
      <video src="https://raw.githubusercontent.com/lakshay-goyal/Exness-Kline/main/packages/assets/video/ExnessWeb.mp4" controls width="100%"></video>
    </td>
    <td width="50%">
      <video src="https://raw.githubusercontent.com/lakshay-goyal/Exness-Kline/main/packages/assets/video/ExnessMobile.mp4" controls width="100%"></video>
    </td>
  </tr>
</table>

<!--
The <video> players above stream the files from raw.githubusercontent.com.
If a player ever shows blank (raw media is rate-limited / CSP-blocked),
the bulletproof fix is to edit this README in the GitHub web editor, drag
each .mp4 into the cell, and swap the src for the generated
user-attachments.githubusercontent.com URL.
-->

Direct links: [web demo](packages/assets/video/ExnessWeb.mp4) · [mobile demo](packages/assets/video/ExnessMobile.mp4)

## 📦 What's Inside

### Applications

| App                          | Path                            | Description                                                                                                                                                 | Port |
| ---------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| **Web trading client**       | `apps/web-trading-client`       | Next.js trading frontend — TradingView-style charts, live order book, order management                                                                      | 3001 |
| **Mobile trading client**    | `apps/mobile-trading-client`    | Expo (React Native) trading app, shipped via EAS (outside the Cloudflare pipeline)                                                                          | —    |
| **Trading API**              | `apps/trading-api`              | Express REST API — auth (JWT + Google OAuth via better-auth), balances, trades, candles. Runs as a Cloudflare Worker (`src/worker.ts`) or under Bun locally | 8000 |
| **Order execution engine**   | `apps/order-execution-engine`   | In-memory order execution, SL/TP monitoring via Binance bookTicker, HTTP RPC                                                                                | 8080 |
| **Trade persistence worker** | `apps/trade-persistence-worker` | Consumes the Upstash/Redis stream, persists users and trade history to Convex                                                                               | —    |

### Web pages

- `/` — landing page with the system architecture overview
- `/docs` — public architecture, infrastructure, and API documentation powered by `public/openapi.json`
- `/login` — authentication (email + Google OAuth)
- `/dashboard` — trading dashboard: live charts, bid/ask, open/closed orders, balance

### Mobile screens

- **Trade** — live market list and order placement
- **Crypto detail** (`crypto/[symbol]`) — per-symbol chart and trading
- **Wallet** — balances and history
- **Profile** — account management

### Shared packages

| Package                                                                   | Purpose                                                                                                                                                |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@repo/utils`                                                             | Shared env config, constants, env examples and infrastructure helpers; see `packages/utils/env/README.md`                                              |
| `@repo/shared-contracts`                                                  | Hand-written interfaces and type aliases for every app and package, shared DTOs, wire literals, and reusable error classes                             |
| `@repo/runtime-validation`                                                | Zod schemas: auth, requests, engine RPC, storage events, and Binance data; env schemas live in `@repo/utils`; Express middleware at dedicated subpaths |
| `@repo/automated-tests`                                                   | All unit and integration suites, fixtures, package boundary checks, and the API smoke script                                                           |
| `@repo/trading-domain`                                                    | Trading domain logic — margin, P/L, TP/SL math, validation                                                                                             |
| `@repo/trading-api-client`                                                | Platform-neutral backend client shared by web and mobile                                                                                               |
| `@repo/trading-client-state`                                              | Redux Toolkit state shared by web and mobile: session, quotes, trades, ticket, feeds                                                                   |
| `@repo/trading-database`                                                  | Convex schema + functions (`convex/`) and the server-side Convex client                                                                                |
| `@repo/web-ui`                                                            | Shared React components (Tailwind)                                                                                                                     |
| `@repo/email-notifications`                                               | Email verification link delivery through Nodemailer                                                                                                    |
| `@repo/eslint-config`, `@repo/typescript-config`, `@repo/tailwind-config` | Shared tooling configs                                                                                                                                 |

### Package boundaries and testing

App directories contain executable application logic and views. Hand-written named
interfaces and type aliases live in `packages/shared-contracts/src`, grouped by their owning
app or package. Import contracts with `import type` from `@repo/shared-contracts` or a subpath
such as `@repo/shared-contracts/trading-client-state`, `@repo/shared-contracts/runtime-validation`, or
`@repo/shared-contracts/web-trading-client/components/dashboard/chart/PriceChart`. Internal contract import paths follow their owning workspace and module names. Framework-generated declarations stay with
their generators. Controllers, services, stores, and workers retain their runtime
implementations alongside their logic. Shared error classes use `@repo/shared-contracts/errors/*`;
the HTTP response writer uses `@repo/utils/http-response-writer`.

Request and message Zod schemas live in `packages/runtime-validation/src`. Import schemas from
`@repo/runtime-validation` or a schema subpath. Express adapters use
`@repo/runtime-validation/middleware` and `@repo/runtime-validation/error-handler` so schema-only
consumers do not load Express helpers. Configuration constants are exposed from
`@repo/utils/constants`. Environment schemas and lazy readers live in `@repo/utils/env`;
canonical env examples and the full configuration inventory live in
[`packages/utils/env`](packages/utils/env/README.md). Run `bun run env:sync` after editing examples.
Schema output contracts are checked with
`satisfies z.ZodType<...>` against the shared types.

All tests live under `packages/automated-tests`, with `apps/` and `packages/` folders
preserving their original ownership. Shared state fixtures live beside those
tests. From the repository root:

```bash
bun run test          # All unit/integration suites and package boundary checks
bun run check-types   # Includes both new packages, mobile, and Worker types
bun run test:api      # API smoke tests; requires the running stack and JWT_SECRET
```

The API smoke script still reads the root `.env` and supports `API_BASE_URL`.
Package boundary tests prevent new suites, named type declarations, and Zod
schemas from drifting back into application code. They also enforce one class per production file and reject circular local runtime imports.

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.2
- Docker + Docker Compose
- Node.js 20.19+ (20.x) or 22.12+ (for tooling, including Knip)

Clone and configure:

```bash
git clone <your-fork-url>
cd Exness
bun install

cp .env.example .env
# Edit .env — at minimum JWT_SECRET, BETTER_AUTH_SECRET,
# GOOGLE_CLIENT_ID/SECRET (OAuth), USER_EMAIL/USER_PASSWORD (email notifications)
```

### Option 1 — Manual setup (local dev)

Run Convex and Redis locally; run all services on the host with hot reload:

```bash
# 1. Convex: a local backend, no account needed (keep it running)
cd packages/trading-database
CONVEX_AGENT_MODE=anonymous bunx convex dev      # or: bun run convex:dev (cloud dev deployment)
#    in another shell, once: share a server secret with the deployment
bunx convex env set CONVEX_SERVER_SECRET <same value as CONVEX_SERVER_SECRET in .env>
cd ../..

# 2. Redis (stands in for Upstash)
docker compose up -d redis

# 3. Start everything (Turborepo)
bun run dev

# ...or individual services
bun run dev --filter=web-trading-client
bun run dev --filter=trading-api
bun run dev --filter=order-execution-engine
```

Useful extras:

```bash
bun run check-types    # typecheck all packages (Bun + Worker builds)
bun run build          # build all packages (web = static export in apps/web-trading-client/out)
bun run test:api                       # API smoke test (API_BASE_URL, JWT_SECRET)
cd apps/trading-api && bunx wrangler dev          # whole Cloudflare stack locally (Worker + container in Docker)
```

### Option 2 — Docker (full stack)

Engine, the trade persistence worker, backend, web (static + `/api` proxy on one origin) and Redis run in Compose; Convex runs on the host (step 1 above). All services read the root `.env`.

```bash
docker compose up -d --build
```

| Service            | URL                   |
| ------------------ | --------------------- |
| Web app (+ `/api`) | http://localhost:3001 |
| Backend API        | http://localhost:8000 |

For Docker-based development with hot reload (bind-mounted source + `bun --watch`, no image rebuilds):

```bash
bun run docker:sync   # applies the docker-compose.dev.yml overlay
```

### Option 3 — Production (Cloudflare)

Every push to `main` deploys via GitHub Actions (`.github/workflows/deploy.yml`):

```
push to main (apps/mobile-trading-client/** ignored)
  → checks: turbo check-types, then build  --filter='!mobile-trading-client'
  → terraform apply (infra/cloudflare) → Upstash Redis + Convex server secret (state in R2)
  → convex deploy (packages/trading-database)        → schema + functions
  → wrangler deploy (apps/trading-api)     → Worker (API + static web) + engine container
```

| Piece                                 | Runs on                                   | Billing                                    |
| ------------------------------------- | ----------------------------------------- | ------------------------------------------ |
| Web (Next.js static export)           | Workers Static Assets                     | free                                       |
| Backend API (Express)                 | Cloudflare Worker (serverless)            | included in Workers Paid ($5/mo)           |
| Engine + the trade persistence worker | 1 always-on Cloudflare Container (`lite`) | ≈ $2–3/mo beyond the plan's included usage |
| Database                              | Convex                                    | free tier                                  |
| Event stream                          | Upstash Redis                             | free tier                                  |
| Terraform state                       | Cloudflare R2                             | free tier                                  |

About **$7–8/month** in total, compared with about $35/month for the old single EC2 instance. Setup, secrets and operations: [`infra/README.md`](infra/README.md). Design notes: [`infra/ARCHITECTURE.md`](infra/ARCHITECTURE.md).

## 🛠️ Technology Stack

- **Frontend**: Next.js, React, Tailwind CSS, lightweight-charts
- **Mobile trading client**: Expo (React Native), NativeWind
- **Trading API**: Express 5, TypeScript, better-auth (JWT + Google OAuth)
- **Data**: Convex (users, positions, trade history, auth), Upstash Redis Streams (persistence events)
- **Market data**: Binance WebSocket bookTicker + Kline REST API
- **Monorepo**: Turborepo + Bun workspaces
- **Infrastructure**: Cloudflare Workers, Containers, Durable Objects, R2; Terraform (Cloudflare + Upstash providers); Docker Compose for local
- **CI/CD**: GitHub Actions — push-to-deploy (Terraform → Convex → Wrangler)

## Code quality

Use Bun 1.3.14 (the development/CI version in `packageManager`) from the repository root. ESLint uses one root configuration for every
workspace and the maintenance scripts; workspace `lint` commands use the same rules.
Warnings fail the check. The shared presets live in `packages/eslint-config`.

| Command                  | Purpose                                                             |
| ------------------------ | ------------------------------------------------------------------- |
| `bun run check`          | Check formatting, lint, TypeScript, and all unit/architecture tests |
| `bun run lint`           | Check JavaScript, TypeScript, and dead code across all workspaces   |
| `bun run lint:dead-code` | Report unused files, exports, types, and dependencies               |
| `bun run lint:fix`       | Apply automatic ESLint fixes, including import ordering             |
| `bun run format`         | Format all supported source, config, and documentation files        |
| `bun run format:check`   | Verify formatting without modifying files                           |
| `bun run check-types`    | Type-check apps, shared packages, and maintenance scripts           |

Run `bun run lint:fix` followed by `bun run format` before committing. ESLint
checks unused variables and parameters, explicit `any`, unsafe type operations,
unhandled/misused promises, exhaustive union switches, React Hooks, and sorted
imports/exports. Named contracts belong in `@repo/shared-contracts`; focused and skipped
unit tests are rejected. Prefix deliberately unused callback parameters with `_`. Handle
asynchronous errors explicitly; use `void` only when deliberately discarding a
promise whose errors are already handled. Type-only dependencies use `import type`.

Knip runs from the root as part of `lint`, `lint:fix`, and `check`, so both CI
workflows reject unused files, exports, types, and dependency declarations. Run
`bun run lint:dead-code` for just this check. The workspace settings in
`knip.jsonc` account for Next.js/Expo routes, Bun entry points, tests, and remotely
invoked Convex functions. Generated Convex exports and framework lifecycle hooks
must remain available even when there is no ordinary import of them. Add a
specific, documented entry point when introducing another dynamic loader; do
not suppress findings with broad source exclusions. Static analysis cannot prove
that every branch or remotely invoked function is unused. TypeScript also rejects
unused locals and parameters through the shared base configuration.

Prettier owns formatting and Tailwind class ordering. Its rules are in
`.prettierrc`; `.editorconfig` sets matching whitespace defaults for editors.
Generated code, native build directories, dependencies, credentials, and build
outputs are excluded from formatting and linting. Do not hand-edit generated files.
Configure your editor to use the workspace's ESLint and Prettier installations.

Tool versions are pinned and installs use `bun.lock`. Mobile also checks unchecked
array/index access. Next.js builds enforce lint and type checks.

The Code quality workflow checks all workspaces, including mobile, on pull requests
and pushes to `main`. Deployment also requires formatting and lint to pass.
