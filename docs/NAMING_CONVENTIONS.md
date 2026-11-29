# Naming conventions and codebase navigation

Names should tell a reader what a module owns, what an operation does, and when to use it. Prefer a few precise words over a generic label. More words are useful only when they remove ambiguity.

Every application and package has a README describing its purpose and important files. Start with the [workspace map](../README.md#-whats-inside), then open the README beside the code. The [source reference](CODEBASE_REFERENCE.md) lists maintained source files and their declared functions/classes.

## Applications

Application directories and package names match and use lowercase kebab-case.

| Previous directory/package     | Current directory/package                                    | Responsibility                                                         |
| ------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `apps/Backend` / `backend`     | `apps/trading-api` / `trading-api`                           | HTTP authentication, account, market-data, and trading endpoints       |
| `apps/Engine` / `engine`       | `apps/order-execution-engine` / `order-execution-engine`     | Executes orders, reserves/settles margin, and monitors risk triggers   |
| `apps/DBstorage` / `dbstorage` | `apps/trade-persistence-worker` / `trade-persistence-worker` | Consumes account/history events from Redis and persists them to Convex |
| `apps/web` / `web`             | `apps/web-trading-client` / `web-trading-client`             | Browser trading application                                            |
| `apps/mobile` / `mobile`       | `apps/mobile-trading-client` / `mobile-trading-client`       | Expo mobile trading application                                        |

## Shared packages

All package imports use the matching workspace name. Tooling packages already have specific names and retain them.

| Previous import           | Current import                | Use it for                                                                               |
| ------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------- |
| `@repo/state`             | `@repo/trading-client-state`  | Shared Redux stores, account/trade state, quote feeds, selectors, and ticket drafts      |
| `@repo/trading-core`      | `@repo/trading-domain`        | Order math, execution quote rules, symbol mapping, input parsing, and engine collections |
| `@repo/db`                | `@repo/trading-database`      | Authenticated Convex server access, schema/functions, and idempotent persistence         |
| `@repo/config`            | `@repo/platform-config`       | Environment settings and platform constants; Redis is an explicit subpath                |
| `@repo/types`             | `@repo/shared-contracts`      | Named interfaces/types, wire messages, constants, and shared response/error classes      |
| `@repo/validation`        | `@repo/runtime-validation`    | Zod schemas, external payload parsers, and Express validation adapters                   |
| `@repo/api-client`        | `@repo/trading-api-client`    | Platform-neutral trading HTTP calls                                                      |
| `@repo/utils`             | `@repo/email-notifications`   | Email verification link delivery                                                         |
| `@repo/ui`                | `@repo/web-ui`                | Shared React web interface primitives                                                    |
| `@repo/test-cases`        | `@repo/automated-tests`       | Unit/integration suites, boundary checks, fixtures, and API smoke tests                  |
| `@repo/eslint-config`     | unchanged                     | Shared lint presets                                                                      |
| `@repo/typescript-config` | unchanged                     | Shared compiler presets                                                                  |
| `@repo/tailwind-config`   | unchanged                     | Shared styling/PostCSS configuration                                                     |
| `packages/assets`         | unchanged; no runtime package | Documentation screenshots, architecture artwork, and demos                               |

The engine's mutable `InMemoryTradingState` and the clients' Redux state have different lifetimes and consumers. Use `@repo/trading-domain/in-memory-state` only for engine state; use `@repo/trading-client-state` for web/mobile state.

## Folders and files

- Name a feature directory after its business responsibility: `orders`, `market-data`, `engine-state`, or `command-dispatch`.
- Name a module after the behavior it implements: `poll-trades-and-balance.ts`, `order-ticket-validation.ts`, or `execution-price-rules.ts`.
- Use kebab-case for TypeScript logic files and PascalCase for React component files. Keep established UI primitive names such as `button.tsx` and `dialog.tsx` where they match the exported component and library convention.
- Use a role suffix where it helps distinguish layers: `.routes.ts` wires endpoints, `.controller.ts` translates HTTP input/output, `.service.ts` implements a use case, `.handler.ts` handles an engine/persistence command, and `.test.ts` verifies its named responsibility.
- Keep framework filenames such as `index.ts`, `page.tsx`, `layout.tsx`, `_layout.tsx`, `[symbol].tsx`, `schema.ts`, and `package.json`. Document their responsibility in the adjacent README. Route filenames and directories also define URLs.
- Avoid new catch-all `utils`, `helpers`, `common`, `model`, or `manager` modules when a domain-specific name is available. A small, conventional UI helper such as `cn` can retain its familiar name with a clear responsibility documented nearby.
- Tests live in `packages/automated-tests/apps/<application>/...` or `packages/automated-tests/packages/<package>/...`, mirroring source ownership. Named contracts live in `packages/shared-contracts/src/<owner>/...`.

Examples from this refactor:

| Previous file                   | Current file                                                  | Why                                                          |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| `state/src/trade-sync.ts`       | `trading-client-state/src/poll-trades-and-balance.ts`         | Names the mechanism and the data refreshed                   |
| `state/src/mappers.ts`          | `trading-client-state/src/backend-trade-mappers.ts`           | Identifies what is converted                                 |
| `state/src/slices/ticket.ts`    | `trading-client-state/src/slices/order-ticket-draft-slice.ts` | Distinguishes editable order input from submitted orders     |
| `db/src/client.ts`              | `trading-database/src/convex-server-client.ts`                | Identifies the database technology and server scope          |
| `utils/src/nodemailer/index.ts` | `email-notifications/src/send-email-verification-link.ts`     | Names the use case rather than its implementation dependency |
| `HelloWorldScreen.tsx`          | `TradingDashboardScreens.tsx`                                 | Describes the actual mobile dashboard implementations        |
| `connected.tsx`                 | `StoreConnectedDashboard.tsx`                                 | Identifies Redux-connected dashboard wrappers                |
| `smooth.ts`                     | `sparkline-svg-paths.ts`                                      | Identifies chart output and rendering format                 |
| `jview.html`                    | `trading-platform-architecture-review.html`                   | Identifies the standalone architecture review report         |

## Functions and classes

Functions use camelCase with a verb and the relevant object. Classes use PascalCase with the responsibility and, when useful, the mechanism. Boolean helpers use `is`, `has`, `can`, or `should`. React hooks start with `use`; constants use SCREAMING_SNAKE_CASE.

| Previous symbol                     | Current symbol                                                | Use case                                                         |
| ----------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------- |
| `tradeFunction`                     | `dispatchEngineCommand`                                       | Selects the handler for an engine RPC command                    |
| `createOrderFunction`               | `handleCreateOrderCommand`                                    | Validates execution conditions and opens a position              |
| `createCloseOrderFunction`          | `handleCloseOrderCommand`                                     | Handles manual close requests                                    |
| `getOpenOrderFunction`              | `handleGetOpenOrdersCommand`                                  | Reads a user's currently open positions                          |
| `getCloseOrdersFunction`            | `handleGetClosedOrdersCommand`                                | Reads this engine instance's closed-order history                |
| `createUserFunction`                | `handleRegisterTradingUserCommand`                            | Registers or reconciles an engine trading user                   |
| `closeOpenOrder`                    | `settleAndCloseOpenOrder`                                     | Settles balance/margin and publishes closed-order history        |
| `dbStorageFunction`                 | `persistValidatedTradingEvent`                                | Validates an event before persistence                            |
| `DBStorageWorker`                   | `TradePersistenceStreamConsumer`                              | Consumes Redis persistence work with acknowledgments and retries |
| `TradingStateStore`                 | `InMemoryTradingState`                                        | Owns engine collections, distinct from client Redux              |
| `Database` / `getDb`                | `ConvexServerClient` / `getTradingDatabase`                   | Authenticated server-side Convex access                          |
| `EngineClient`                      | `TradingEngineRpcClient`                                      | Forwards API commands to the execution engine                    |
| `redisStreams`                      | `createRedisStreamsClient`                                    | Constructs a Redis Streams adapter                               |
| `nodemailerSender`                  | `sendEmailVerificationLink`                                   | Sends the verification email                                     |
| `startMarketFeed` / `useMarketFeed` | `startBinanceMarketPriceFeed` / `useBinanceMarketPriceFeed`   | Streams live Binance quotes into client state                    |
| `startTradeSync` / `useTradeSync`   | `startTradeAndBalancePolling` / `useTradeAndBalancePolling`   | Refreshes account/trade state in the background                  |
| `validateTicket`                    | `validateOrderTicketForSubmission`                            | Checks a ticket draft against live quotes                        |
| `estimateTicket`                    | `estimateOrderTicketMargin`                                   | Previews margin usage                                            |
| `toOpenOrder` / `toCloseOrder`      | `mapBackendTradeToOpenOrder` / `mapBackendTradeToClosedOrder` | Converts backend records into client view models                 |
| `reconcileById`                     | `reconcilePolledEntitiesById`                                 | Preserves unchanged row references across polling                |
| `CandlesService.initDatabase`       | `HistoricalCandlesService.logCandleDataSource`                | Reports the Binance source; it never initialized a database      |

Public declarations with non-obvious behavior should have JSDoc explaining when they are used, what they change, and meaningful return/error behavior. Document lifecycle cleanup, units, external effects, retries, and important limitations. Avoid comments that merely repeat the name.

```ts
/**
 * Refreshes balances and open/closed trades in the background.
 * Returns a stop callback that clears timers and aborts in-flight requests.
 */
export const startTradeAndBalancePolling = /* implementation */;
```

## Imports and runtime boundaries

```ts
import { createTradingStore } from '@repo/trading-client-state';
import { useTradeAndBalancePolling } from '@repo/trading-client-state/trading-state-hooks';
import { orderCalculator } from '@repo/trading-domain/order-calculations';
import { getTradingDatabase } from '@repo/trading-database';
import { createRedisStreamsClient } from '@repo/platform-config/redis-streams';
import type { TradingApiGateway } from '@repo/shared-contracts/trading-client-state/trading-api-gateway';
```

Use `import type` for contracts. Keep React hooks in their explicit subpath and Redis connections out of the platform-config root export so consumers load only the runtime they need.

## Compatibility and verification

Workspace names and internal imports migrate together; the old private package paths are removed. Run `bun install` after pulling this refactor so workspace links match the new names. Package exports, tests, Docker build paths, setup scripts, CI filters, lint scopes, and documentation use the new source paths.

Some existing names are external contracts: `/api/v1/...` routes, RPC `function` literals (`createCloseOrder`, `getOpenOrder`, etc.), the Redis stream/group names, persisted fields such as `stippage`, Convex module/function/table names, and the Cloudflare `EngineContainer` class/migration. Renaming them requires an explicit compatibility migration, so they remain stable here. The Docker Compose service aliases `backend`, `engine`, `dbstorage`, and `web` also remain stable for existing commands and internal hostnames; their Dockerfiles point at the renamed applications.

From the repository root:

```bash
bun install --frozen-lockfile
bun run check
bun run build
bun run dev --filter=web-trading-client
bun run dev:web
bun run test:api # requires the running stack and configured credentials
```

When changing a name, update references and the owning README in the same change, regenerate the source reference with `bun run docs:reference`, and run the affected checks. Never manually edit framework-generated declarations.
