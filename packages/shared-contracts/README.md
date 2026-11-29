# Shared contracts

`packages/shared-contracts` · `@repo/shared-contracts`

Hand-written interfaces, type aliases, wire messages, contract literals, and reusable API error classes for every workspace.

## Files and responsibilities

| File or directory                                                                                    | Responsibility and use case                                                                                                   |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/api.ts, src/trading.ts, and src/engine-and-persistence-messages.ts`                             | Shared API DTOs, trading records, and engine RPC/persistence message contracts. Wire literals retain their existing spelling. |
| `src/runtime-validation.ts and src/runtime-validation`                                               | Parsed input types checked by runtime validation schemas.                                                                     |
| `src/trading-client-state`                                                                           | Client view models, Redux state, gateway, feed/polling options, and selector contracts.                                       |
| `src/trading-api, src/order-execution-engine, src/web-trading-client, and src/mobile-trading-client` | Application-owned contracts mirror the owning source responsibility.                                                          |
| `src/trading-database, src/utils, src/trading-domain, src/trading-api-client, and src/web-ui`        | Package-owned contracts mirror the owning package.                                                                            |
| `src/automated-tests`                                                                                | Fixtures, fakes, and smoke-test contracts owned by the centralized test package.                                              |
| `src/errors`                                                                                         | Engine errors; the response writer lives in `@repo/utils/http-response-writer`.                                               |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
