import type { TradingPersistenceEvent } from '@repo/shared-contracts';
import { applyPersistenceEvent, getTradingDatabase } from '@repo/trading-database';
import { DB_STORAGE_CONFIG, REDIS_STREAMS } from '@repo/utils';
import { config } from '@repo/utils/env';
import { createRedisStreamsClient, type RedisStreamsClient } from '@repo/utils/redis-streams';

// Engine -> Upstash stream -> DBstorage -> Convex. The stream decouples order
// execution from history writes; if Upstash is unreachable the event is
// written to Convex directly so trade history is never dropped.

let connection: Promise<RedisStreamsClient> | undefined;

const getStreams = async (): Promise<RedisStreamsClient> => {
  connection ??= (async () => {
    const streams = createRedisStreamsClient(config.REDIS_URL);
    await streams.connect();
    return streams;
  })().catch((error: unknown) => {
    connection = undefined; // retry the connection on the next event
    throw error;
  });
  return connection;
};

/** Publishes account/history work to Redis. Falls back to a direct Convex write if publishing fails; logs if both attempts fail. */
export const publishPersistenceEvent = async (event: TradingPersistenceEvent): Promise<void> => {
  try {
    const streams = await getStreams();
    await streams.publish(REDIS_STREAMS.DB_STORAGE, event, DB_STORAGE_CONFIG.STREAM_MAX_LEN);
  } catch (streamError) {
    console.error('Persistence stream unavailable, writing to Convex directly:', streamError);
    try {
      await applyPersistenceEvent(getTradingDatabase(), event);
    } catch (dbError) {
      console.error('Failed to persist engine event:', event, dbError);
    }
  }
};

/** Disconnects the lazily created Redis publisher during engine shutdown. */
export const disconnectPersistenceEventPublisher = async (): Promise<void> => {
  if (connection !== undefined) {
    const streams = await connection.catch(() => undefined);
    await streams?.disconnect();
  }
};
