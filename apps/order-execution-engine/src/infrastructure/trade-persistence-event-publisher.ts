import type { TradingPersistenceEvent } from '@repo/shared-contracts';
import { applyPersistenceEvent, getTradingDatabase } from '@repo/trading-database';
import { DB_STORAGE_CONFIG, REDIS_STREAMS } from '@repo/utils';
import { config } from '@repo/utils/env';
import { createRedisStreamsClient, type RedisStreamsClient } from '@repo/utils/redis-streams';

// Engine -> Upstash stream -> DBstorage -> Convex. The stream decouples order
// execution from history writes; if Upstash is unreachable the event is
// written to Convex directly so trade history is never dropped.

/** Upper bound on connect + XADD before the direct Convex write takes over. */
const PUBLISH_TIMEOUT_MS = 2000;
const RECONNECT_MAX_DELAY_MS = 2000;

let connection: Promise<RedisStreamsClient> | undefined;

const getStreams = async (): Promise<RedisStreamsClient> => {
  connection ??= (async () => {
    // Fail fast while Redis is down: without `disableOfflineQueue` node-redis
    // queues XADD until it reconnects, so the Convex fallback never runs and the
    // engine RPC hangs. Reconnect forever with a capped delay (also after a
    // socket timeout, which the default strategy treats as fatal).
    const streams = createRedisStreamsClient(config.REDIS_URL, {
      disableOfflineQueue: true,
      socket: {
        connectTimeout: PUBLISH_TIMEOUT_MS,
        reconnectStrategy: (retries: number) => Math.min(2 ** retries * 50, RECONNECT_MAX_DELAY_MS),
      },
    });
    await streams.connect();
    return streams;
  })().catch((error: unknown) => {
    connection = undefined; // retry the connection on the next event
    throw error;
  });
  return connection;
};

const publishToStream = async (event: TradingPersistenceEvent): Promise<void> => {
  const streams = await getStreams();
  if (!streams.isOpen) {
    connection = undefined; // client gave up or was closed; build a new one next time
    throw new Error('Redis publisher is closed');
  }
  await streams.publish(REDIS_STREAMS.DB_STORAGE, event, DB_STORAGE_CONFIG.STREAM_MAX_LEN);
};

const withTimeout = async <T>(work: Promise<T>, timeoutMs: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Redis publish timed out after ${String(timeoutMs)}ms`));
    }, timeoutMs);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
};

/** Publishes account/history work to Redis. Falls back to a direct Convex write if publishing fails or exceeds PUBLISH_TIMEOUT_MS; logs if both attempts fail. Both paths are idempotent, so a late XADD after a timeout is harmless. */
export const publishPersistenceEvent = async (event: TradingPersistenceEvent): Promise<void> => {
  try {
    await withTimeout(publishToStream(event), PUBLISH_TIMEOUT_MS);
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
    const streams = await withTimeout(connection, PUBLISH_TIMEOUT_MS).catch(() => undefined);
    await streams?.disconnect();
  }
};
