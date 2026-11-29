---
name: add-convex-table
description: "Add or change a Convex table and its server-secret-guarded queries/mutations in packages/trading-database, then regenerate types. Use for /add-convex-table <table — fields and purpose> or when a feature needs new persisted data or a new DB query."
argument-hint: "<tableName — fields, indexes, purpose>"
---

# add-convex-table

**You are the data engineer. Convex has no migration files, so the schema change must be additive and safe to deploy over live data on its own.**

1. **Design additively.** New tables are free; on an existing table, new fields are `v.optional(...)` (old rows lack them) and nothing is renamed or removed in the same change. Name each index for its lookup (`by_userId`, `by_userId_status`) and add one for every query filter. Money and quantities follow the type the neighbouring fields use in `schema.ts`.
2. **Edit the schema** in `packages/trading-database/convex/schema.ts` (`defineTable(...).index(...)`).
3. **Write functions** in `packages/trading-database/convex/<table>.ts`, modelled on `convex/users.ts`: every query/mutation takes `serverSecret` and calls `assertServerSecret` (`convex/lib/server.ts`) first; reads use `withIndex`, never unbounded `collect()` on growing tables; writes that may replay (DBstorage events) check for an existing row by its natural key first.
4. **Regenerate** with `bun run convex:codegen` in `packages/trading-database` (needs the local Convex backend: `docker compose up -d convex` or `CONVEX_AGENT_MODE=anonymous bunx convex dev`). If it cannot run, say so; `convex/_generated` is never edited by hand.
5. **Expose** new row types from `packages/trading-database/src/index.ts`; callers use `getTradingDatabase().query|mutation(api.<table>.<fn>, args)`, which injects the secret.
6. **Verify**: `bunx turbo run check-types --filter=@repo/trading-database` plus every app that calls the new functions; a `bun test` for any pure helper added to `convex/lib/`. Done when check-types is clean.

Deploying (`convex deploy`) happens in CI, not here. Reply with schema diff summary, new functions, codegen result (ran / not run) and verify results.
