---
name: add-api-endpoint
description: "Add one REST endpoint to apps/trading-api with every layer: zod schema, route, controller, service, typed errors, shared types, client method, test. Use for /add-api-endpoint <METHOD /api/v1/path — purpose> or when asked to add a backend route."
argument-hint: "<METHOD /api/v1/path — what it does>"
---

# add-api-endpoint

**You are the backend engineer adding one endpoint the way the repo already adds them. The reader gets a route whose happy path reads straight through, with validation and errors in their own named homes.**

1. **Pin the contract.** Write down method, path, auth (`authMiddleware` or public), request (body/query/params), success data, and each failure with its status. If it needs engine state, the engine command must exist first (`/add-engine-command`). Read the other side of the seam: the web thunk in `apps/web-trading-client/lib/store/api.ts` or `@repo/trading-api-client` method that will call it.
2. **Shared types.** Add request/response DTOs to `packages/shared-contracts/src/api.ts` (or `trading.ts` for domain values), using `as const` arrays + derived types where values are enumerable. Export from `packages/shared-contracts/src/index.ts`.
3. **Validation.** Add the zod schema to `apps/trading-api/src/validation/schemas/<area>.schemas.ts`, reusing `common.schemas.ts` pieces; export through `schemas/index.ts`.
4. **Service, then controller, then route**, modelled on `features/balance/`:
   - `features/<area>/services/<area>.service.ts` — the decisions; business guards as named private methods; returns data or throws `ApiError.<factory>()` from `validation/error-handler.ts` (add a factory there if the status/message pair is new). Engine via `getTradingEngineRpcClient(req)`, DB via `getTradingDatabase()`.
   - `features/<area>/controllers/<area>.controller.ts` — `asyncHandler` arrow property: read input, call one service method, `ResponseWriter.success(...)`.
   - Route in `features/<area>/<area>.routes.ts` (new areas) or the existing router: `authMiddleware` → `validateBody|Query|Params(schema)` → controller. New router: add the path to `API_ROUTES` in `packages/platform-config/src/platform-constants.ts` and `app.use` it in `app/trading-api-application.ts` `configureRoutes`.
5. **Client.** Add the call where its consumer lives: `TradingApiClient` in `packages/trading-api-client` (mobile) and/or `apps/web-trading-client/lib/store/api.ts` (web). If the store needs it, add a `TradingApiGateway` method in `packages/trading-client-state/src/trading-api-gateway.ts` and implement it in both gateways.
6. **Test.** `features/<area>/services/<area>.service.test.ts` with `bun test`: happy path plus one test per failure status, engine/DB replaced by fakes. Then run § Verify quick for `trading-api`, `@repo/shared-contracts`, and the client package. Done when all print clean.

Reply with the files changed, the contract (method, path, statuses), and verify results. Touch only the layers listed; README API section updates in the same change if it lists routes.
