# Platform configuration

`packages/platform-config` · `@repo/platform-config`

Lazy environment configuration, shared platform constants, and a separately imported Redis Streams client.

## Files and responsibilities

| File or directory               | Responsibility and use case                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `src/env/environment-config.ts` | config lazily validates environment values; requireEnv rejects missing required settings at first use.                                 |
| `src/env/load-dotenv.ts`        | Loads root environment files for Bun services; import @repo/platform-config/load-environment for the side effect.                      |
| `src/platform-constants.ts`     | Re-exports the shared platform constants from the contracts package.                                                                   |
| `src/redis-streams-client.ts`   | RedisStreamsClient manages connection, publication, consumer-group reads, and acknowledgments; createRedisStreamsClient constructs it. |
| `src/index.ts`                  | Exports environment configuration and constants. Import /redis-streams explicitly to keep node-redis out of Worker bundles.            |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
