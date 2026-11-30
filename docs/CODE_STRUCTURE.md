# Code structure

Start with the owning workspace, then the feature. Keep entry points small and put implementation beside the behavior it provides.

## Repository map

| Directory                                           | Responsibility                                                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `apps/web-trading-client/app`                       | Next.js routes and layouts                                                                                               |
| `apps/web-trading-client/components/dashboard`      | Trading UI grouped into chart, markets, orders, order-ticket, layout, and shared components                              |
| `apps/web-trading-client/components/landing`        | Landing sections; substantial previews and illustrations have their own subdirectories                                   |
| `apps/mobile-trading-client/src/app`                | Expo routes and layouts                                                                                                  |
| `apps/mobile-trading-client/src/features/auth`      | Authentication components and services; session and PIN operations have focused modules                                  |
| `apps/mobile-trading-client/src/features/dashboard` | Wallet, orders, profile, and markets, with screen adapters, context, hooks, and shared UI                                |
| `apps/mobile-trading-client/src/features/trading`   | Mobile trading API adapter and haptics                                                                                   |
| `apps/mobile-trading-client/src/shared`             | Platform helpers, configuration, loading views, and reusable UI                                                          |
| `apps/trading-api/src/features`                     | Each API feature owns its routes, controllers, and services                                                              |
| `apps/order-execution-engine/src/features`          | Command dispatch, order handlers, users, market data, and engine state                                                   |
| `apps/trade-persistence-worker/src`                 | Persistence handlers and stream infrastructure                                                                           |
| `packages/trading-client-state/src/features`        | Account, session, market-data, orders, and order-ticket state; reducers, requests, and selectors stay with their feature |
| `packages/trading-client-state/src/store`           | Store composition and store contracts                                                                                    |
| `packages/trading-client-state/src/synchronization` | Polling that coordinates several features                                                                                |
| `packages/trading-domain/src`                       | Pure order rules, market-data transformations, and in-memory engine state                                                |
| `packages/runtime-validation/src`                   | Feature request schemas, engine messages, persistence events, market data, and HTTP adapters                             |
| `packages/shared-contracts/src`                     | Shared wire contracts and app/package-owned types grouped by responsibility                                              |
| `packages/utils/src`                                | Environment readers, feature-specific constants, and HTTP/Redis infrastructure                                           |
| `packages/trading-database/src`                     | Server client and persistence adapters                                                                                   |
| `packages/trading-database/convex`                  | Convex schema and deployed functions; names are remote API contracts                                                     |
| `packages/automated-tests`                          | Tests grouped by owning workspace and feature, plus architecture checks                                                  |
| `scripts`, `infra`, `apps/docker`                   | Maintenance commands, infrastructure, and container entry points                                                         |

Small packages such as email notifications and shared UI do not need an extra directory for every file. Add a directory when it groups a real responsibility or when a feature gains several supporting modules.

## File boundaries

- Put each production class in its own file. A class may share a file with its factory or singleton when they serve the same responsibility.
- Prefer one main screen, component, hook, service, or operation per file. Small related UI primitives can stay together.
- Split a file when it combines responsibilities: chart rendering and data loading, several screens, transport requests and Redux reducers, or geometry and scene composition.
- Aim for roughly 100–300 lines of implementation. Review files approaching 400 lines; length is a signal, not a reason to divide a cohesive function arbitrarily. Declarative SVG, generated files, and scenario-rich tests can be longer.
- Keep handwritten named interfaces and type aliases in `@repo/shared-contracts`, matching the owning feature. Use `import type` for type-only dependencies.
- Preserve framework filenames and remote entry points. Do not move generated code, Expo/Next.js route files, or Convex registered functions solely to satisfy a directory convention.

## Imports and public APIs

Inside a feature, import the concrete module that owns the implementation. Avoid importing a feature's entry point from its children, which can introduce circular dependencies.

Package entry points and documented subpaths remain the consumer API. Their `package.json` exports can point to nested implementations without forcing applications to know a package's internal layout. Keep server environment readers and HTTP adapters on explicit subpaths so client imports stay runtime-neutral.

When moving a module, update its imports, package export target, owning contracts, tests, and documentation together. Move tests with their feature and keep all suites under `packages/automated-tests`.

## Verification

Run from the repository root:

```sh
bun run check
bun run build
```

`check` runs formatting, ESLint, unused-code analysis, TypeScript, and unit/architecture tests. Live API smoke tests use `bun run test:api` and require the running services and configured credentials.
