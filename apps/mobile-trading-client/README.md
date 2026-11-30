# Mobile trading client

`apps/mobile-trading-client` · `mobile-trading-client`

Expo application for authentication, live trading, balances, and account settings.

| Directory                                               | Responsibility                                                                                       |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/app`                                               | Expo Router routes, layouts, and URL parameters                                                      |
| `src/features/auth/components`                          | Google sign-in, PIN and biometric setup, and onboarding views                                        |
| `src/features/auth/services`                            | Authentication client, logging, storage, biometrics, Google flow, and focused session/PIN operations |
| `src/features/dashboard/screens`                        | Store-connected wallet, trades, profile, and crypto-detail screens                                   |
| `src/features/dashboard/markets`                        | Market list items, candle chart, and order-entry form                                                |
| `src/features/dashboard/orders`                         | Open/closed trade cards, trade details, and order tabs                                               |
| `src/features/dashboard/wallet` and `profile`           | Wallet and account views                                                                             |
| `src/features/dashboard/context`, `hooks`, and `shared` | Dashboard feed ownership, action context, interaction hooks, and shared display components           |
| `src/features/trading/services`                         | Trading API adapter and trade haptics                                                                |
| `src/store`                                             | Mobile Redux store                                                                                   |
| `src/shared`                                            | Platform adapters, public environment config, loading views, and reusable UI                         |
| `assets`                                                | Icons, fonts, and splash resources                                                                   |

Routes compose feature screens. The dashboard provider owns foreground feed/polling cleanup; each screen subscribes only to the data it renders.

See the [code structure guide](../../docs/CODE_STRUCTURE.md) and [naming conventions](../../docs/NAMING_CONVENTIONS.md).
