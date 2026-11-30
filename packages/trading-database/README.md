# Trading database

`packages/trading-database` · `@repo/trading-database`

Convex schema and server functions plus the authenticated server client used by API, engine, and persistence worker.

## Files and responsibilities

| File or directory                                    | Responsibility and use case                                                                                                 |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `src/client/convex-server-client.ts`                 | ConvexServerClient injects CONVEX_SERVER_SECRET into server queries/mutations; getTradingDatabase lazily shares one client. |
| `src/persistence/apply-trading-persistence-event.ts` | applyPersistenceEvent normalizes and applies account/history events idempotently.                                           |
| `convex/schema.ts`                                   | Persistent trading and authentication tables and indexes. Table/field names are stored contracts.                           |
| `convex/engine.ts`                                   | Atomic position/margin operations and engine restart state loading.                                                         |
| `convex/users.ts and convex/orders.ts`               | Trading account operations and persisted closed-order history.                                                              |
| `convex/authUsers.ts and convex/betterAuth.ts`       | Authentication records and Better Auth adapter operations.                                                                  |
| `convex/lib`                                         | Shared server-secret checks and account helpers.                                                                            |
| `convex/_generated`                                  | Convex-owned API and data model declarations; regenerate with convex:codegen.                                               |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
