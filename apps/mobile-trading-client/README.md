# Mobile trading client

`apps/mobile-trading-client` · `mobile-trading-client`

Expo application for mobile authentication, live market trading, wallet balances, and account settings.

## Files and responsibilities

| File or directory                            | Responsibility and use case                                                                                                                             |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app`                                    | Expo Router routes, tab layouts, and symbol detail URLs; \_layout.tsx and [symbol].tsx are framework conventions.                                       |
| `src/components/TradingDashboardScreens.tsx` | Shared dashboard provider and trade, wallet, profile, and crypto detail screen implementations. This replaces the misleading HelloWorldScreen filename. |
| `src/components`                             | Reusable authentication, PIN/biometric setup, loading, animation, and trading interface components.                                                     |
| `src/lib/trading-api.ts`                     | Adapts TradingApiClient to the TradingApiGateway used by shared Redux thunks.                                                                           |
| `src/lib/store.ts`                           | Creates the mobile Redux store using shared trading reducers.                                                                                           |
| `src/lib/*auth*`                             | Google sign-in, session/token storage, local biometrics, and authentication logging.                                                                    |
| `assets`                                     | Expo icons, splash images, fonts, and other mobile resources.                                                                                           |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
