# Exness — repo contract

Crypto CFD trading platform. Bun + Turborepo monorepo. Every human and agent reads this before changing code. A rule lives in exactly one place: here, or in `.claude/rules/` (loaded by path). If a rule here conflicts with the code you need to write, amend the rule in the same PR instead of ignoring it.

## Map
- `apps/Backend` — Express 5 REST API. Bun entry `src/index.ts`; Cloudflare Worker entry `src/worker.ts` (`wrangler.jsonc`, `EngineContainer` Durable Object). Routes `/api/v1/{auth,balance,supportedAssets,candles,trade}` (paths in `packages/config/src/constant/index.ts`). better-auth at `/api/auth/*`.
- `apps/Engine` — in-memory matching/positions engine. `Bun.serve` `/rpc` + `/health` (`src/rpc/engine-server.ts`), Binance bookTicker feed, restores state from Convex on boot, emits persistence events to Redis stream `stream:dbStorage`.
- `apps/DBstorage` — Redis Streams consumer group; applies persistence events to Convex idempotently (`src/features/storage/db-storage.handler.ts`).
- `apps/web` — Next.js App Router, static export. Store in `lib/store/` = `@repo/state` slices + web-only `ui` slice; backend calls in `lib/store/api.ts`.
- `apps/mobile` — Expo + expo-router + NativeWind; store from `@repo/state` (`src/lib/store.ts`), backend via `@repo/api-client`.
- `packages/types` (DTOs, `EngineCommand` union, stream events) · `trading-core` (domain math, validation, symbols) · `state` (client Redux: session, account, market, trades, ticket slices, selectors, market feed, trade sync, React hooks; backend reached only through an injected `TradingGateway`) · `db` (Convex schema + functions + client) · `config` (env, constants, Redis streams) · `api-client` · `ui` (shadcn) · `utils` · tooling packages.
- Request path: client → Backend route → controller → service → `EngineClient` POST `/rpc` → Engine dispatcher → handler → in-memory state → persistence event → DBstorage → Convex.

## Layers
Backend (`apps/Backend/src`), one home per concern, top to bottom, never skipping a layer:
- `features/<name>/routes` or `routes/<name>.routes.ts` — wire middleware: auth → `validateBody/Query/Params(schema)` → controller.
- `features/<name>/controllers/<name>.controller.ts` — read request, call one service method, write the response through `ResponseWriter`. No business rules.
- `features/<name>/services/<name>.service.ts` — decisions, business guards, engine/DB calls, logging.
- `validation/schemas/<name>.schemas.ts` — zod request shapes (structural validation).
- `validation/error-handler.ts` — `ApiError` factories + `globalErrorHandler` (the error → HTTP mapper).
- `infrastructure/` — clients for other systems (engine). Data access goes through `@repo/db` `getDb()`, never raw Convex clients.
Engine: `features/<area>/<name>.handler.ts` exporting `<name>Function`, registered in `features/dispatcher/trade-dispatcher.ts` (typed map, one handler per `EngineCommand['function']`). Pure trading math lives in `packages/trading-core`, not in handlers.

## Reference examples
Model each change on these; there is no second way to do something the repo already does.
- New endpoint: `apps/Backend/src/features/trading/trade.routes.ts`, `apps/Backend/src/routes/balance.routes.ts`; register in `app/backend-application.ts`, path in `API_ROUTES`. Skill: `/add-api-endpoint`.
- Service + controller: `features/balance/services/balance.service.ts` + `features/balance/controllers/balance.controller.ts`.
- Zod schema: `validation/schemas/trading.schemas.ts` (builds on `common.schemas.ts`).
- Engine command: `apps/Engine/src/features/orders/get-open-orders.handler.ts` (simple), `create-order.handler.ts` (complex). Skill: `/add-engine-command`.
- Convex table/query: `packages/db/convex/schema.ts`, `packages/db/convex/users.ts`. Skill: `/add-convex-table`.
- Web page: `apps/web/app/dashboard/page.tsx`. Skill: `/add-web-page`.
- Shared client state: `packages/state/src/slices/trades.ts` (slice + thunks via `extra.gateway`), `selectors.ts`, tests with the fake gateway in `test-helpers.ts`.
- Mobile screen: `apps/mobile/src/app/(dashboard)/(tabs)/trade.tsx` (route file re-exporting a component). Skill: `/add-mobile-screen`.
- Shared type: `packages/types/src/trading.ts` (`as const` array + derived type).

## Shared code to reuse
`ResponseWriter` (`utils/response-writer.ts`), `asyncHandler`, `validateBody/Query/Params`, `ApiError`, `getEngineClient(req)`, `getDb()` (injects `serverSecret`), `assertServerSecret` (`convex/lib/server.ts`), `@repo/config` streams wrapper and env loader, `@repo/trading-core` math and symbol lists, `@repo/api-client` `TradingApiClient`, `@repo/state` slices/selectors/`createTradingStore`/`useMarketFeed`/`useTradeSync`, `@repo/ui` components.

## Deliberate repetition and known debt
- Controllers and services are exported singletons (`export const xService = new XService()`); keep the pattern.
- Services return `{ ok, data } | { ok: false, error }` today and controllers map by string — debt. New code returns or throws `ApiError` (typed, carries status); do not add new string matching.
- Client state shared by web and mobile lives in `@repo/state`; an app keeps only state no other client needs (web `ui` slice). Web backend calls go in `lib/store/api.ts` (axios, implements `TradingGateway`); mobile's in `src/lib/trading-api.ts` (wraps `@repo/api-client`). Web keeps its own `components/ui`; new shared UI goes in `@repo/ui`.
- `apps/mobile/src/components/HelloWorldScreen.tsx` (2600+ lines) is debt: new mobile screens go in their own component files.

## Generated files (never hand-edit)
`packages/db/convex/_generated/**` (`bun run convex:codegen`), `apps/Backend/worker-configuration.d.ts` (`bun run cf-typegen` in Backend), `apps/web/next-env.d.ts`.

## Tests
- Runner: `bun test` (built in, no install). Files: `<name>.test.ts` beside the source (`src/features/balance/services/balance.service.test.ts`). Pure logic in `packages/trading-core` and engine handlers first; services with the engine client and `getDb()` replaced by in-test fakes passed through the existing seams.
- Owned tests: `bun test <path/to/file.test.ts>`. All tests: `bun test` from the repo root.
- Web/mobile have no component test setup; test their pure logic (`lib/`, selectors, slices) with `bun test`. Adding a component test runner is its own task.
- HTTP smoke: `bun run test:api` against a running backend (`docker compose up -d`).

## Verify
- **Quick** (after each change): `bunx turbo run check-types --filter=<package-name>` and the owned tests.
- **Full**: `bun run check-types && bun run lint && bun run format:check && bun test && bunx turbo run build --filter='!mobile'`. Mobile changes add `bunx turbo run check-types lint --filter=mobile`.
- Report each command as pass / fail (first error) / not run (why).

## Repo checks
`bash .claude/scripts/repo-checks.sh <worktree> <base-sha>` greps added lines only and must print `OK` for new code.

## Worktree setup
Inside `.claude/worktrees/<slug>-NN`: `bun install`; symlink untracked env files from the main checkout (`.env`, `apps/web/.env.local`, `packages/db/.env.local`, `apps/Backend/.dev.vars` when present). Smoke: `bun run check-types`.

## Definition of done
- Every added or changed behaviour has a test that fails without the change, error paths included.
- Docs the change touches (README, `infra/ARCHITECTURE.md`) updated in the same PR; generated files regenerated, not edited.
- `/feature-review` reports zero blockers and zero majors, or the PR body lists what remains.
- The report names every check run with its result and every check not run.
- Safety: no `convex deploy`, `wrangler deploy` or `terraform apply` from an agent; those run in CI.

## Skills
Feature lifecycle: `/feature-build` (orchestrator) → `/feature-init` → `/feature-explore` → `/feature-workflow` → `/feature-spec` → `/feature-worktree` → `/feature-tdd` → `/feature-execute` → `/feature-review`. Feature state lives in `docs/features/<slug>/`; read `progress.md` and `decisions.md` first.
Scaffolding: `/add-api-endpoint`, `/add-engine-command`, `/add-convex-table`, `/add-web-page`, `/add-mobile-screen`. Meta: `/skill-generator`.
Agents: `code-reviewer`, `review-fixer`, `spec-reviewer`, `edge-case-finder`.
