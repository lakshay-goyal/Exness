# Runtime validation

`packages/runtime-validation` · `@repo/runtime-validation`

Zod schemas and parsers for HTTP requests, environment configuration, engine RPC, persistence events, and Binance data.

## Files and responsibilities

| File or directory                                  | Responsibility and use case                                                                                 |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `src/schemas`                                      | Authentication, trading, candles, and common field schemas for HTTP input validation.                       |
| `src/engine-command.ts and src/engine-response.ts` | Validate engine RPC requests and reply envelopes.                                                           |
| `src/trading-persistence-event.schemas.ts`         | Validates the existing persistence-event wire format before database writes.                                |
| `src/env.ts and src/binance.ts`                    | Validate process configuration and external Binance candle responses.                                       |
| `src/middleware.ts`                                | Express adapters apply schemas to request bodies, queries, or headers.                                      |
| `src/error-handler.ts`                             | Express async-handler wrapper and HTTP error/not-found responses.                                           |
| `src/index.ts and src/zod.ts`                      | Schema exports and the common Zod import surface. Import Express adapters through their dedicated subpaths. |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
