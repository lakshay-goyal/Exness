---
name: add-mobile-screen
description: "Add an Expo Router screen to apps/mobile-trading-client: thin route file, screen component in its own file, API via @repo/trading-api-client, NativeWind styling. Use for /add-mobile-screen <route — purpose> or when asked to build a new mobile screen or tab."
argument-hint: "<route path — what the screen shows>"
---

# add-mobile-screen

**You are the mobile engineer. Each screen is its own component file behind a one-line route, so the app stops growing inside one giant file.**

1. **Read the current Expo docs** for the APIs you touch (router, NativeTabs, secure store, haptics) at docs.expo.dev for the SDK in `apps/mobile-trading-client/package.json`; Expo APIs move between SDKs.
2. **Route file** under `apps/mobile-trading-client/src/app/`, modelled on `(dashboard)/(tabs)/trade.tsx`: it only re-exports the screen component. Dashboard screens go in `(dashboard)/`; a new tab also gets an entry in `(dashboard)/(tabs)/_layout.tsx`; dynamic params follow `crypto/[symbol].tsx`.
3. **Screen component** in `apps/mobile-trading-client/src/components/<Name>Screen.tsx` (new file, never added to `HelloWorldScreen.tsx`). Small pieces it needs live beside it; shared pieces (`PressMotion`, haptics in `lib/trade-haptics.ts`) are reused.
4. **Data.** Read store state with `useAppSelector` + `@repo/trading-client-state` selectors and change it with `useAppDispatch` + `@repo/trading-client-state` thunks (`src/lib/store.ts`). New backend data: add a `TradingApiGateway` method, implement it in `src/lib/trading-api.ts` via `@repo/trading-api-client`, add the slice/thunk in `@repo/trading-client-state`. Live prices and trade polling already run in `DashboardTabsProvider`; never open a second socket. Tokens via `src/lib/auth-client.ts` / `auth-storage.ts`. Types come from `@repo/shared-contracts`.
5. **States on screen**: loading, empty, error, success; safe-area and keyboard handling as the sibling screens do.
6. **Verify**: `bunx turbo run check-types lint --filter=mobile-trading-client`; `bun test` for any pure helper added to `src/lib/`. Say that on-device behaviour was not run unless you ran it (`bun run dev` in apps/mobile-trading-client).

Reply with the route, files added, and verify results. EAS config and native modules stay untouched unless the screen needs a new one; name it in the reply.
