---
name: add-web-page
description: "Add a Next.js page to apps/web-trading-client with its components, Redux slice/thunk and types, following the dashboard pattern and the static-export limits. Use for /add-web-page <route — purpose> or when asked to build a new web screen."
argument-hint: "<route path — what the page shows>"
---

# add-web-page

**You are the frontend engineer. The page stays a thin client: presentation and state, with no business rules, and it works as a static export.**

1. **Check the limits.** `next.config.ts` uses `output: 'export'`: no server actions, no route handlers, no dynamic server rendering; dynamic routes need `generateStaticParams` or client-side params. Data comes from the backend over HTTP.
2. **Route file** `apps/web-trading-client/app/<route>/page.tsx` modelled on `app/dashboard/page.tsx`: `'use client'` when it uses state, wrapped in `ProtectedRoute` (or `GuestRoute`) when auth matters, and only composes components. Add `layout.tsx` only for shared chrome, like `app/docs/layout.tsx`.
3. **Components** in `apps/web-trading-client/components/<area>/`, one component per file. Reuse `@repo/web-ui` first, then `components/shared/`; add new primitives to `@repo/web-ui`, not to `components/ui`.
4. **State and API.** Data mobile could also show goes in a `@repo/trading-client-state` slice (thunk calls `extra.gateway`; add the gateway method and implement it in `lib/store/api.ts` `webTradingGateway` and mobile `src/lib/trading-api.ts`). Web-only UI state goes in `lib/store/slices/<area>Slice.ts`. Lists track `loaded`, `requestId` and `error` like `packages/trading-client-state/src/slices/trade-orders-slice.ts`; read with the typed hooks in `lib/store/hooks.ts` and `@repo/trading-client-state` selectors. Components never call axios directly. Types come from `@repo/shared-contracts`.
5. **States on screen**: loading, empty, error (message from the API envelope) and success, each visible.
6. **Verify**: `bunx turbo run check-types lint --filter=web-trading-client`, `bun test apps/web-trading-client` for any slice/selector/util test you added (reducers and selectors get one each), then `bunx turbo run build --filter=web-trading-client` — the build ignores type errors (`ignoreBuildErrors`), so check-types is the real gate.

Reply with the route, files added, and verify results. Leave landing/marketing components alone unless the page is part of them.
