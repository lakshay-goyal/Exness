---
paths:
  - "apps/web/**/*.{ts,tsx}"
  - "apps/mobile/**/*.{ts,tsx}"
  - "packages/ui/**/*.{ts,tsx}"
  - "packages/api-client/**/*.ts"
---

# Frontend rules

- Thin client: presentation and state only. Trading rules (margin, PnL, validation of order size) come from `@repo/trading-core` or the backend, never re-written in a component.
- Web data flow: component → typed hook → slice thunk (`lib/store/api.ts`) → backend. Components never call axios or fetch directly. Use the typed hooks from `lib/store/hooks.ts`, not raw `useDispatch`/`useSelector`.
- Mobile data flow: screen → `src/lib/*` → `@repo/api-client`. One screen per component file.
- Types the backend returns come from `@repo/types`; a backend field change updates the type, the client call and its test in the same PR.
- Every async view renders loading, empty, error and success states.
- Reusable primitives go in `@repo/ui` (web) or beside the mobile components; no third copy of button/card.
