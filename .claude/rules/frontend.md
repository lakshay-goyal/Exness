---
paths:
  - "apps/web-trading-client/**/*.{ts,tsx}"
  - "apps/mobile-trading-client/**/*.{ts,tsx}"
  - "packages/web-ui/**/*.{ts,tsx}"
  - "packages/trading-api-client/**/*.ts"
  - "packages/trading-client-state/**/*.ts"
---

# Frontend rules

- Thin client: presentation and state only. Trading rules (margin, PnL, validation of order size) come from `@repo/trading-domain` or the backend, never re-written in a component.
- One store per client, built with `createTradingStore` from `@repo/trading-client-state`. State that more than one client needs (session, balance, quotes, trades, order ticket) is a slice in `@repo/trading-client-state`; an app adds a slice only for state no other client has (web `ui`). No React Context or component `useState` for server data or session.
- Thunks reach the backend only through the injected `TradingApiGateway` (`extra.gateway`); `@repo/trading-client-state` never imports axios, Next.js or React Native; the one platform global it uses (`WebSocket` in the market feed) is injectable for tests.
- Web data flow: component → typed hook (`lib/store/hooks.ts`) → `@repo/trading-client-state` thunk → `webTradingGateway` (`lib/store/api.ts`) → backend. Requests outside the store (candles, auth) are functions in `lib/store/api.ts`. Components never call axios or fetch directly.
- Mobile data flow: screen → typed hook (`src/lib/store.ts`) → `@repo/trading-client-state` thunk → `mobileTradingGateway` (`src/lib/trading-api.ts`) → `@repo/trading-api-client`. One screen per component file.
- Live data: one market feed (`useBinanceMarketPriceFeed`) and one trade poll (`useTradeAndBalancePolling`) per app, mounted at the dashboard root; never a second socket or poll in a screen. Socket ticks are batched before they reach the store.
- Selectors over derived values: PnL, margin, equity and live marks come from `@repo/trading-client-state` selectors, not recomputed in components.
- Types the backend returns come from `@repo/shared-contracts`; a backend field change updates the type, the client call and its test in the same PR.
- Every async view renders loading, empty, error and success states.
- Reusable primitives go in `@repo/web-ui` (web) or beside the mobile components; no third copy of button/card.
