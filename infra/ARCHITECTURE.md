# Exness — Cloudflare Architecture

This document describes the optional Workers Paid deployment and its migration from AWS.
See [live Cloudflare Tunnel production](README.md#live-production-cloudflare-tunnel) for the
current architecture and release process.

## 1. Big picture

```
                      ┌──────────────────────────── Cloudflare ────────────────────────────┐
 Browser / Mobile ───▶│ Worker "exness"                                                     │
                      │  ├─ Static Assets  /*      Next.js export (apps/web-trading-client/out)    [free]   │
                      │  ├─ Express        /api/*  apps/trading-api via node:http compat         │
                      │  ├─ cron * * * * *         engine keep-alive / restart               │
                      │  └─ DO EngineContainer ──▶ Container (lite, always on)               │
                      │                              ├─ engine     :8080 /rpc /health        │
                      │                              └─ dbstorage  stream consumer           │
                      │  R2: Terraform state                                                 │
                      └──────────────┬───────────────────────────────┬───────────────────────┘
                                     │ HTTPS                         │ rediss://
                              ┌──────▼──────┐                 ┌──────▼──────┐
                              │   Convex    │                 │   Upstash   │
                              │ users       │                 │ stream:     │
                              │ openOrders  │◀── dbstorage ───│ dbStorage   │
                              │ orders      │                 └─────────────┘
                              │ auth*       │
                              └─────────────┘
```

## 2. Service mapping (AWS → Cloudflare)

| Before (AWS)                         | After                                | Notes                                                                          |
| ------------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------ |
| EC2 + Docker Compose (6 containers)  | Worker + 1 Container                 | only the stateful engine is always on                                          |
| Next.js `next start` server          | Workers Static Assets                | every page is a client component, so it exports statically                     |
| Express on EC2 :8000                 | Same Express app in a Worker         | `httpServerHandler` from `cloudflare:node`                                     |
| Postgres + Prisma                    | Convex                               | `packages/trading-database/convex/*`; better-auth uses a custom Convex adapter |
| MongoDB snapshots (`snap-shotting`)  | removed                              | open positions are written transactionally to Convex instead                   |
| Self-hosted Redis                    | Upstash Redis                        | persistence stream only                                                        |
| Redis streams for backend↔engine RPC | HTTP through a Durable Object        | no polling, no shared reply stream                                             |
| ECR                                  | Cloudflare container registry        | `wrangler deploy` builds and pushes                                            |
| SSM Parameter Store                  | Worker secrets + Convex env          | values come from Terraform outputs and GitHub secrets                          |
| S3 (state + deploy artifacts)        | R2 (state)                           | deploy artifacts are no longer needed                                          |
| nginx + Let's Encrypt + EIP          | Cloudflare edge                      | TLS and the custom domain come from the Worker route                           |
| GitHub OIDC → IAM role               | Cloudflare / R2 / Upstash API tokens | Cloudflare has no OIDC federation for deploys                                  |

## 3. Design decisions

**Backend → engine over HTTP, not streams.** The old flow pushed a command to
`stream:exness`. It then polled `stream:exnessReceive` for a matching
`requestId`, using up to 200 XREADs, and that stream was never trimmed. That
would be slow from a Worker and expensive on Upstash, which bills per command.
Now the Worker calls `getContainer(env.ENGINE, 'singleton').fetch('/rpc')`.
That is one HTTP round trip and costs no Redis commands.

**Margin and position are one transaction.** `engine.openPosition` checks and
deducts the balance and inserts the `openOrders` row in a single serializable
Convex mutation. `engine.closePosition` credits margin ± P&L and deletes the
row the same way. A second close of the same order is rejected, so a manual
close racing a stop-loss can no longer credit twice. Previously the balance
was in Postgres and the positions were only in memory, so a crash stranded
reserved margin.

**Snapshotting removed.** The old `snap-shotting` service imported the
engine's state arrays in a _separate process_, so it only ever saved its own
empty memory. Recovery now comes from `engine.loadState` on boot: users plus
open positions from Convex.

**Upstash stream kept for persistence.** The engine `XADD`s closed orders and
user upserts with approximate `MAXLEN ~ 10000` trimming. DBstorage reads with a
consumer group using a stable consumer name and acknowledges entries only after
Convex accepts the write. The writes are idempotent on `orderId`, which makes
delivery at-least-once and safe. If Upstash is unreachable, the engine writes
the event to Convex directly.

**Convex access control.** Every Convex function is public at the HTTP API, so
each one requires a `secret` argument. It must match the deployment env var
`CONVEX_SERVER_SECRET`, which is generated by Terraform. `@repo/trading-database` injects it
automatically.

**Always-on container.** `EngineContainer.onActivityExpired` is a no-op, so the
container never sleeps. The minute cron calls `/health`, which also starts the
container after a deploy, host maintenance or a crash. `start-trading-services.sh`
exits if either process dies, so the container restarts cleanly.

## 4. Client state

Web and mobile share one Redux Toolkit model, `packages/trading-client-state` (`@repo/trading-client-state`):

```
component / screen ──▶ typed hooks ──▶ @repo/trading-client-state thunks ──▶ TradingApiGateway ──▶ Backend /api/v1
                                         ▲     │                 web:    lib/store/api.ts (axios)
Binance bookTicker ──▶ startBinanceMarketPriceFeed ──┘     ▼                 mobile: src/lib/trading-api.ts (@repo/trading-api-client)
   (ticks batched every 150 ms)        slices: session · account · market · trades · ticket
                                       selectors: live marks, PnL, margin (trading-core rules)
```

- Each app builds its store with `createTradingStore(gateway, reducer)`; web adds a `ui` slice.
- `useBinanceMarketPriceFeed` (one socket, batched ticks, reconnect with backoff) and `useTradeAndBalancePolling`
  (3 s poll, restarts per session, aborts in-flight requests, paused when mobile is backgrounded)
  run once at the dashboard root.
- `sessionStarted` / `sessionEnded` reset every user-scoped slice; responses that land after a
  session change are dropped by request id.

## 5. Verification done for this migration

Everything below ran locally with no cloud credentials. Convex ran as an
anonymous local backend and a Redis container stood in for Upstash.

- `turbo check-types` for all packages, including the Worker build with workerd types.
- `next build` static export.
- `terraform validate` and `fmt` for both stacks.
- `scripts/test-api.ts`, 15/15, against each runtime:
  - Bun processes
  - Docker Compose (nginx single origin)
  - `wrangler dev`: Worker → Durable Object → real container in Docker
- Engine restart restores open positions, which can then be closed.
- A live Binance tick triggers a take-profit, and the trade is written to history.
- The stream consumer group fully acknowledges every event.
- The better-auth Convex adapter (user, session, update, delete, user-create hook)
  works through better-auth's internal adapter.
- The container shuts down cleanly on SIGTERM.

Not verified: a real `wrangler deploy`, `convex deploy` or `terraform apply`
against live accounts (no credentials here), and Upstash's handling of blocking
`XREADGROUP`, which local Redis stood in for.
