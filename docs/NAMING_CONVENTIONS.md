# Naming conventions

See the [code structure guide](CODE_STRUCTURE.md) for the workspace map and file boundaries.

- Name workspaces after their responsibility: `trading-api`, `order-execution-engine`, `trading-client-state`.
- Name feature directories after the behavior they own: `auth`, `orders`, `market-data`, `order-ticket`, `account`.
- Use descriptive kebab-case filenames for services, handlers, schemas, hooks, and utilities. Existing React components use PascalCase filenames.
- Name a class file after the class's role, for example `trading-engine-rpc-client.ts`. Keep one production class per file.
- Name React component files after their main component, and hooks after the operation they manage.
- Use `index.ts` for a deliberate public entry point. Internal modules should import concrete implementation files.
- Use `shared` only for code with several consumers. Keep feature-specific helpers with their feature.
- Keep framework conventions such as `page.tsx`, `_layout.tsx`, `[symbol].tsx`, and generated filenames intact.
- Preserve wire strings, database fields, route URLs, Redux action names, and remotely invoked Convex names during organizational refactors.

## Existing layout changes

| Previous location                                   | Current responsibility                                                              |
| --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `trading-client-state/src/*.ts` and `src/slices`    | `src/features`, `src/store`, `src/hooks`, `src/shared`, and `src/synchronization`   |
| Mobile `src/components/TradingDashboardScreens.tsx` | `src/features/dashboard` screens, components, hooks, and context                    |
| Mobile `src/lib/*auth*`                             | `src/features/auth/services`, including session and PIN modules                     |
| Web `components/dashboard/*.tsx`                    | `chart`, `markets`, `orders`, `order-ticket`, `layout`, and `shared`                |
| API `src/routes`                                    | Routes colocated under their owning `src/features/*`                                |
| `runtime-validation/src/schemas` and root parsers   | Feature schemas, shared fields, engine, persistence, market-data, and HTTP adapters |
| `trading-domain/src/domain`                         | `src/orders` and `src/market-data`                                                  |
| `utils/src/services`                                | `src/infrastructure/http` and `src/infrastructure/redis`                            |
