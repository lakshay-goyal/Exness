# Shared TypeScript configuration

`packages/typescript-config` · `@repo/typescript-config`

Compiler presets for Bun services/packages, Next.js, Expo, and React libraries.

## Files and responsibilities

| File or directory                   | Responsibility and use case                                      |
| ----------------------------------- | ---------------------------------------------------------------- |
| `base.json`                         | Common strict compiler settings.                                 |
| `bun-app.json and bun-package.json` | Service and package compiler presets for Bun.                    |
| `nextjs.json and expo-app.json`     | Framework compiler settings for browser and mobile applications. |
| `react-library.json`                | Shared React component compiler settings.                        |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
