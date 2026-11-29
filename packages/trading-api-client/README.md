# Trading API client

`packages/trading-api-client` · `@repo/trading-api-client`

Platform-neutral HTTP client for balances, open/closed trades, order mutations, and historical candles.

## Files and responsibilities

| File or directory                                    | Responsibility and use case                                                                                                  |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `src/features/trading/trading-api-client.ts`         | TradingApiClient attaches access tokens, unwraps response envelopes, forwards abort signals, and exposes trading operations. |
| `src/shared/parsing/parse-array-response-payload.ts` | parseArrayResponsePayload accepts array payloads or JSON-encoded arrays from existing backend responses.                     |
| `src/index.ts`                                       | Public package exports. Mobile adapts this client to shared Redux; web currently uses its own Axios gateway.                 |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
