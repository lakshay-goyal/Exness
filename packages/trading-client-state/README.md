# Trading client state

`packages/trading-client-state` · `@repo/trading-client-state`

Redux state, selectors, client view models, and background synchronization shared by web and mobile.

## Files and responsibilities

| File or directory                                               | Responsibility and use case                                                                                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/create-trading-store.ts`                                   | createTradingStore injects a TradingApiGateway into thunks and configures shared reducers.                                                             |
| `src/trading-api-gateway.ts`                                    | Re-exports the backend access contract; clients supply platform-specific implementations.                                                              |
| `src/trading-state-hooks.ts`                                    | Typed Redux hooks plus useBinanceMarketPriceFeed and useTradeAndBalancePolling; effects own connection/timer cleanup.                                  |
| `src/binance-market-price-feed.ts`                              | startBinanceMarketPriceFeed buffers Binance ticks, periodically flushes state, samples history, and reconnects with backoff.                           |
| `src/poll-trades-and-balance.ts`                                | startTradeAndBalancePolling refreshes balances and open/closed trades; its stop callback aborts outstanding requests.                                  |
| `src/order-ticket-validation.ts`                                | validateOrderTicketForSubmission checks drafts against live quotes; estimateOrderTicketMargin previews margin usage.                                   |
| `src/client-order-calculations.ts`                              | Client view-model adapters for shared trading math, side conversion, and quote lookup.                                                                 |
| `src/backend-trade-mappers.ts`                                  | mapBackendTradeToOpenOrder and mapBackendTradeToClosedOrder normalize backend responses for the UI.                                                    |
| `src/reconcile-polled-entities.ts`                              | reconcilePolledEntitiesById preserves unchanged row/array references across polling updates.                                                           |
| `src/trading-state-selectors.ts`                                | Memoized account metrics, live positions, quote, ticket, and request-state selectors.                                                                  |
| `src/trading-request-errors.ts`                                 | Recognizes canceled requests and selects useful error messages from transport/backend failures.                                                        |
| `src/slices`                                                    | account-balance-slice, market-quotes-slice, authenticated-session-slice, order-ticket-draft-slice, and trade-orders-slice own separate state concerns. |
| `src/trading-view-models.ts and src/trading-store-contracts.ts` | Re-export shared contracts without importing a platform application.                                                                                   |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
