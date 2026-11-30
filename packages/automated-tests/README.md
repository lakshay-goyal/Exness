# Automated tests

`packages/automated-tests` · `@repo/automated-tests`

Centralized unit/integration tests, architecture boundary checks, fixtures, and the live API smoke script.

## Files and responsibilities

| File or directory                                   | Responsibility and use case                                                                                 |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `apps and packages`                                 | Mirror production workspace ownership and module names; <responsibility>.test.ts tests that responsibility. |
| `architecture.test.ts`                              | Checks package boundaries, one class per production module, and acyclic local runtime imports.              |
| `packages/trading-client-state/src/test-helpers.ts` | Fake TradingApiGateway, store factories, and shared client-state fixtures.                                  |
| `smoke/test-api.ts`                                 | Exercises a running API. Run bun run test:api with API_BASE_URL and required auth environment settings.     |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
