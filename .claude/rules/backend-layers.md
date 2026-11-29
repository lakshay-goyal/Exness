---
paths:
  - "apps/trading-api/src/**/*.ts"
  - "apps/order-execution-engine/src/**/*.ts"
  - "apps/trade-persistence-worker/src/**/*.ts"
---

# Backend, engine and storage rules

- One layer per file: routes wire middleware, controllers translate HTTP, services decide, `infrastructure/` talks to other systems, `@repo/trading-database` talks to Convex. A file whose description needs "and" is split.
- Structural validation is a zod schema in `validation/schemas/` applied by `validateBody|Query|Params` before the controller runs. Business rules are named guard methods in the service (`guardSufficientMargin`), returning or throwing typed errors.
- Errors: new code throws or returns `ApiError` factories from `validation/error-handler.ts`; `globalErrorHandler` maps them to HTTP. Controllers never match on error message strings. Raw Convex/engine errors never reach the response body.
- Services receive what the flow already holds (the user row, the order) instead of an id they would re-fetch. Lists are fetched in one query, never inside a loop.
- Engine handlers stay synchronous over in-memory state where they can; every state change emits exactly one persistence event; DBstorage applies each event idempotently.
- Money, price and quantity math lives in `@repo/trading-domain` with the precision rules already there; handlers call it, they do not re-implement it.
- Config and env values are read through `@repo/platform-config`, not `process.env` in feature code.
- Logs carry ids (userId, orderId, correlationId), never tokens, secrets or full request bodies.
