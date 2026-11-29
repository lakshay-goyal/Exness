# Order execution engine

`apps/order-execution-engine` · `order-execution-engine`

Executes order commands using live Binance quotes, reserves and settles margin in Convex, and monitors stop-loss and take-profit triggers.

## Files and responsibilities

| File or directory                                            | Responsibility and use case                                                                                                                           |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/command-dispatch/engine-command-dispatcher.ts` | dispatchEngineCommand selects the typed handler for an admitted engine command.                                                                       |
| `src/features/orders/create-order.handler.ts`                | handleCreateOrderCommand validates inputs and quote freshness, checks slippage, then reserves margin and opens a position.                            |
| `src/features/orders/close-order.handler.ts`                 | handleCloseOrderCommand handles manual requests; settleAndCloseOpenOrder also serves price-triggered closes, updates balances, and publishes history. |
| `src/features/orders/get-open-orders.handler.ts`             | handleGetOpenOrdersCommand returns the user's open positions with current execution prices.                                                           |
| `src/features/orders/get-closed-orders.handler.ts`           | handleGetClosedOrdersCommand returns only closed trades observed by this engine instance; complete history lives in Convex.                           |
| `src/features/users/register-trading-user.handler.ts`        | handleRegisterTradingUserCommand creates or reconciles an in-memory trading user and publishes persistence work.                                      |
| `src/features/engine-state`                                  | Named views of shared in-memory users, orders, and quotes; restore-engine-state.ts hydrates users and open positions at startup.                      |
| `src/features/market-data/binance-market-data.service.ts`    | BinanceMarketDataService maintains execution quotes and checks risk triggers.                                                                         |
| `src/rpc/engine-command-http-server.ts`                      | startEngineCommandHttpServer validates commands, serves health checks, and dispatches RPC requests.                                                   |
| `src/infrastructure/trade-persistence-event-publisher.ts`    | Publishes events to Redis with a direct Convex fallback when publishing fails.                                                                        |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
