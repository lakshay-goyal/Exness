# Shared ESLint configuration

`packages/eslint-config` · `@repo/eslint-config`

ESLint presets for TypeScript, React, and Next.js workspaces.

## Files and responsibilities

| File or directory   | Responsibility and use case                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `base.js`           | Common TypeScript, import ordering, safety, and generated-file exclusions.                    |
| `react-internal.js` | React and React Hooks rules.                                                                  |
| `next.js`           | Next.js plugin and rules; applied to the web trading client by the root ESLint configuration. |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
