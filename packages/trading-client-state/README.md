# Trading client state

`packages/trading-client-state` · `@repo/trading-client-state`

Redux state, selectors, view models, and synchronization shared by web and mobile.

| Directory                                                              | Responsibility                                                                                 |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/features/session`                                                 | Authentication state and session selectors                                                     |
| `src/features/account`                                                 | Balance requests/state, invalidation actions, and account metrics                              |
| `src/features/market-data`                                             | Live Binance feed, quotes/history state, and market selectors                                  |
| `src/features/orders`                                                  | Order requests, reducer, selectors, response mappers, and calculation adapters                 |
| `src/features/order-ticket`                                            | Draft state, ticket selectors, validation, and margin estimates                                |
| `src/store`                                                            | Store composition and shared store contracts                                                   |
| `src/synchronization`                                                  | Cross-feature trades/balance polling with abort cleanup                                        |
| `src/hooks`                                                            | React hooks that own feed and polling lifecycles                                               |
| `src/shared/api`, `shared/errors`, `shared/models`, and `shared/state` | Gateway contracts, request errors, view-model contracts, and entity reconciliation             |
| `src/index.ts`                                                         | Runtime-neutral package API; React hooks remain on the dedicated `trading-state-hooks` subpath |

Order thunks inject `TradingApiGateway` through the store. Reducers own state transitions; selectors live with their feature. Public package imports remain stable when implementation modules move.

See the [code structure guide](../../docs/CODE_STRUCTURE.md) and [naming conventions](../../docs/NAMING_CONVENTIONS.md).
