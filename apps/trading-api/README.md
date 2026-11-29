# Trading API

`apps/trading-api` · `trading-api`

Public HTTP endpoints for authentication, account balances, supported assets, historical candles, and order commands.

## Files and responsibilities

| File or directory                                     | Responsibility and use case                                                                              |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `src/app/trading-api-application.ts`                  | TradingApiApplication assembles Express middleware, routes, error handling, and the engine RPC client.   |
| `src/features/*/controllers`                          | Translate validated HTTP requests into service calls and API responses.                                  |
| `src/features/*/services`                             | Implement authentication and trading use cases; call the engine or database where required.              |
| `src/routes and src/features/trading/trade.routes.ts` | Attach authentication and validation middleware to public API endpoints.                                 |
| `src/http`                                            | HttpRequestReader reads request fields; the API response writer exposes the shared response envelope.    |
| `src/infrastructure/engine`                           | TradingEngineRpcClient forwards correlated commands to the order execution engine.                       |
| `src/worker.ts and src/engine-container.ts`           | Cloudflare entrypoint and EngineContainer Durable Object; the registered class name is deployment state. |
| `src/index.ts`                                        | Bun entrypoint for local and Docker HTTP serving.                                                        |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
