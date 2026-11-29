---
paths:
  - "apps/web/**/*.{ts,tsx}"
  - "apps/mobile/**/*.{ts,tsx}"
  - "packages/ui/**/*.{ts,tsx}"
  - "packages/api-client/**/*.ts"
  - "packages/state/**/*.ts"
---

# Frontend rules

- Thin client: presentation and state only. Trading rules (margin, PnL, validation of order size) come from `@repo/trading-core` or the backend, never re-written in a component.
- One store per client, built with `createTradingStore` from `@repo/state`. State that more than one client needs (session, balance, quotes, trades, order ticket) is a slice in `@repo/state`; an app adds a slice only for state no other client has (web `ui`). No React Context or component `useState` for server data or session.
- Thunks reach the backend only through the injected `TradingGateway` (`extra.gateway`); `@repo/state` never imports axios, Next.js or React Native; the one platform global it uses (`WebSocket` in the market feed) is injectable for tests.
- Web data flow: component → typed hook (`lib/store/hooks.ts`) → `@repo/state` thunk → `webTradingGateway` (`lib/store/api.ts`) → backend. Requests outside the store (candles, auth) are functions in `lib/store/api.ts`. Components never call axios or fetch directly.
- Mobile data flow: screen → typed hook (`src/lib/store.ts`) → `@repo/state` thunk → `mobileTradingGateway` (`src/lib/trading-api.ts`) → `@repo/api-client`. One screen per component file.
- Live data: one market feed (`useMarketFeed`) and one trade poll (`useTradeSync`) per app, mounted at the dashboard root; never a second socket or poll in a screen. Socket ticks are batched before they reach the store.
- Selectors over derived values: PnL, margin, equity and live marks come from `@repo/state` selectors, not recomputed in components.
- Types the backend returns come from `@repo/types`; a backend field change updates the type, the client call and its test in the same PR.
- Every async view renders loading, empty, error and success states.
- Reusable primitives go in `@repo/ui` (web) or beside the mobile components; no third copy of button/card.
