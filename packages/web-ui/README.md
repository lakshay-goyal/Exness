# Shared web UI

`packages/web-ui` · `@repo/web-ui`

Reusable React interface primitives styled with Tailwind; app-specific dashboard and mobile views live in their applications.

## Files and responsibilities

| File or directory         | Responsibility and use case                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `src/components`          | Accessible primitives such as Button, Dialog, Table, Chart, and Form, following their established component names. |
| `src/hooks/use-mobile.ts` | Browser viewport hook used by responsive web primitives.                                                           |
| `src/lib/utils.ts`        | cn merges conditional Tailwind class names; the conventional helper name is retained.                              |
| `src/styles/globals.css`  | Shared theme tokens and base styling.                                                                              |
| `postcss.config.mjs`      | PostCSS configuration exported for web consumers.                                                                  |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
