# Web trading client

`apps/web-trading-client` · `web-trading-client`

Next.js browser application for sign-in, real-time trading, account views, and product/API documentation.

## Files and responsibilities

| File or directory                                         | Responsibility and use case                                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `app`                                                     | Next.js routes. page.tsx and layout.tsx are framework filenames; route directory names define public URLs. |
| `components/dashboard`                                    | Trading chart, market quotes, account metrics, order entry, and order history views.                       |
| `components/dashboard/layout/StoreConnectedDashboard.tsx` | Redux-connected wrappers subscribe each dashboard widget to its required state.                            |
| `components/dashboard/shared/sparkline-svg-paths.ts`      | Builds monotone SVG line/area paths for small market-history charts.                                       |
| `components/landing and components/docs`                  | Product introduction and API/architecture documentation views.                                             |
| `context/AuthContext.tsx`                                 | Coordinates browser session state and authentication actions.                                              |
| `lib/store`                                               | Web trading gateway, authentication restoration, typed Redux hooks, and web-only layout state.             |
| `components/ui`                                           | App-local interface primitives. Shared primitives belong in @repo/web-ui.                                  |
| `public`                                                  | Static assets and the OpenAPI contract served by the web application.                                      |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
