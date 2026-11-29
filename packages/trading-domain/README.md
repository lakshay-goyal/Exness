# Trading domain

`packages/trading-domain` · `@repo/trading-domain`

Trading calculations, quote rules, symbol mapping, input parsing, and engine in-memory collections reused across applications.

## Files and responsibilities

| File or directory                      | Responsibility and use case                                                                                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/domain/order-calculations.ts`     | orderCalculator computes margin, profit/loss, current position prices, and stop-loss/take-profit close reasons. Margin is full notional value.                  |
| `src/domain/execution-price-rules.ts`  | priceNormalizer normalizes legacy price scales, selects bid/ask execution prices, and checks freshness/slippage.                                                |
| `src/domain/market-symbol-mapping.ts`  | marketSymbolMapper translates supported Binance, application, and display symbol spellings.                                                                     |
| `src/domain/trade-input-parsing.ts`    | tradeInputValidator parses sides and bounded numeric forms used by engine handlers.                                                                             |
| `src/domain/binance-market-data.ts`    | Builds Binance combined bookTicker URLs and parses external live-price messages.                                                                                |
| `src/state/in-memory-trading-state.ts` | InMemoryTradingState owns mutable users, positions, history, and quote arrays. Its singleton is engine state; client Redux lives in @repo/trading-client-state. |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
