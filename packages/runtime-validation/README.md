# Runtime validation

`packages/runtime-validation` · `@repo/runtime-validation`

Zod schemas and parsers for HTTP requests, engine RPC, persistence events, and Binance data.

## Files and responsibilities

| File or directory                                                | Responsibility and use case                                                                                 |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `src/features` and `src/shared`                                  | Authentication, trading, candles, and common field schemas for HTTP input validation.                       |
| `src/engine/engine-command.ts and src/engine/engine-response.ts` | Validate engine RPC requests and reply envelopes.                                                           |
| `src/persistence/trading-persistence-event.schemas.ts`           | Validates the existing persistence-event wire format before database writes.                                |
| `src/market-data/binance.ts`                                     | Validate external Binance candle responses. Environment validation lives in `@repo/utils/env/schema`.       |
| `src/http/middleware.ts`                                         | Express adapters apply schemas to request bodies, queries, or headers.                                      |
| `src/http/error-handler.ts`                                      | Express async-handler wrapper and HTTP error/not-found responses.                                           |
| `src/index.ts and src/zod.ts`                                    | Schema exports and the common Zod import surface. Import Express adapters through their dedicated subpaths. |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
