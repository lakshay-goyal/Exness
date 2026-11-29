# Shared contracts

`packages/shared-contracts` · `@repo/shared-contracts`

Hand-written interfaces, type aliases, wire messages, constants, and reusable API error/response classes for every workspace.

## Files and responsibilities

| File or directory                                                                                       | Responsibility and use case                                                                                                   |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/api.ts, src/trading.ts, and src/engine-and-persistence-messages.ts`                                | Shared API DTOs, trading records, and engine RPC/persistence message contracts. Wire literals retain their existing spelling. |
| `src/constants.ts`                                                                                      | Platform defaults, routes, supported assets, and stream configuration constants.                                              |
| `src/runtime-validation.ts and src/runtime-validation`                                                  | Parsed input types checked by runtime validation schemas.                                                                     |
| `src/trading-client-state`                                                                              | Client view models, Redux state, gateway, feed/polling options, and selector contracts.                                       |
| `src/trading-api, src/order-execution-engine, src/web-trading-client, and src/mobile-trading-client`    | Application-owned contracts mirror the owning source responsibility.                                                          |
| `src/trading-database, src/platform-config, src/trading-domain, src/trading-api-client, and src/web-ui` | Package-owned contracts mirror the owning package.                                                                            |
| `src/automated-tests`                                                                                   | Fixtures, fakes, and smoke-test contracts owned by the centralized test package.                                              |
| `src/errors and src/http`                                                                               | Shared runtime ApiError/engine errors and API response envelope writer.                                                       |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
