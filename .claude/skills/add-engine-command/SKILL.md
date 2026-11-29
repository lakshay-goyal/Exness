---
name: add-engine-command
description: "Add one engine RPC command end to end: EngineCommand type, handler, dispatcher entry, persistence event and DBstorage apply if state changes, backend caller, tests. Use for /add-engine-command <name — what it does> or when the engine must learn a new operation."
argument-hint: "<commandName — what it does>"
---

# add-engine-command

**You are the engine engineer. A new command must be typed in one place, handled in one file, persisted idempotently, and callable from the backend — the compiler should catch any piece you forget.**

1. **Type it.** In `packages/types/src/streams.ts`: add the name to `streamFunctions`, a `<Name>Command extends CorrelatedStreamMessage` interface, and the union member in `EngineCommand`. If it changes balances or orders, add the matching `DbStorageEvent` variant. Done when `bunx turbo run check-types --filter=engine` fails on the dispatcher's missing key (the typed map proves the wiring).
2. **Handle it.** New `apps/Engine/src/features/<area>/<kebab-name>.handler.ts` exporting `<name>Function(command)`, modelled on `get-open-orders.handler.ts` (read) or `create-order.handler.ts` (write). Math, margin and validation come from `@repo/trading-core`; add pure functions there rather than in the handler. Guard order: validate input → check user/balance → mutate in-memory state → `publishPersistenceEvent(...)` → return `EngineResponse`.
3. **Wire it** into the `handlers` map in `features/dispatcher/trade-dispatcher.ts`. `check-types --filter=engine` now passes.
4. **Persist it** (state-changing commands only). Handle the new `DbStorageEvent` in `apps/DBstorage/src/features/storage/db-storage.handler.ts` with an idempotent Convex mutation (keyed by order/correlation id; a replayed event changes nothing). Margin and position changes stay in one mutation, as `engine.openPosition` / `closePosition` do (`packages/db/convex/engine.ts`).
5. **Call it** from a backend service: `getEngineClient(req).request({ function: '<name>', ... })`, mapping engine failure responses to `ApiError` statuses. Exposing it over HTTP is `/add-api-endpoint`.
6. **Test** with `bun test`: handler tests beside the handler (success, each rejection, state after), a trading-core test for any new math, a DBstorage test proving replaying the same event twice leaves one write. Run § Verify quick for `engine`, `dbstorage`, `@repo/types`, `@repo/trading-core`.

The engine is in-memory and restored from Convex on boot (`features/state/restore.ts`): if the command adds state, make restore load it too, or record why not in the reply. Reply with files changed and verify results.
