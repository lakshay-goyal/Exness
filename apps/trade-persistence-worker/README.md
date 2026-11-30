# Trade persistence worker

`apps/trade-persistence-worker` · `trade-persistence-worker`

Consumes Redis trading events and records account/history changes in Convex with at-least-once delivery.

## Files and responsibilities

| File or directory                                                 | Responsibility and use case                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/infrastructure/streams/trade-persistence-stream-consumer.ts` | TradePersistenceStreamConsumer connects to the Redis consumer group, retries pending work, and acknowledges successfully persisted entries. |
| `src/features/persistence/persist-trading-event.handler.ts`       | persistValidatedTradingEvent rejects invalid event payloads and delegates idempotent writes to the database package.                        |
| `src/index.ts`                                                    | Loads environment configuration, starts consumption, and disconnects on shutdown.                                                           |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
