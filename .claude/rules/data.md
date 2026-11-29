---
paths:
  - "packages/trading-database/**/*.ts"
  - "packages/shared-contracts/src/engine-and-persistence-messages.ts"
---

# Data rules

- Convex schema changes are additive: new tables, new `v.optional` fields, new indexes. Removing or renaming a field is its own change after every writer and reader has moved.
- Every Convex function takes `serverSecret` and calls `assertServerSecret` first.
- Every query filter has an index; growing tables are read with `withIndex` and a limit.
- Writes reached from DBstorage are idempotent by natural key (order id, correlation id): applying the same event twice leaves one effect.
- Balance and position changes happen in one mutation so they cannot drift apart.
- `convex/_generated` is regenerated with `bun run convex:codegen`, never edited.
