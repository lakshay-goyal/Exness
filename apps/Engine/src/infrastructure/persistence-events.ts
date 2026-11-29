import { config, DB_STORAGE_CONFIG, REDIS_STREAMS } from '@repo/config';
import { type RedisStreams, redisStreams } from '@repo/config/streams';
import { applyPersistenceEvent, getDb } from '@repo/db';
import type { DbStorageEvent } from '@repo/types';

// Engine -> Upstash stream -> DBstorage -> Convex. The stream decouples order
// execution from history writes; if Upstash is unreachable the event is
// written to Convex directly so trade history is never dropped.

let connection: Promise<RedisStreams> | undefined;

const getStreams = async (): Promise<RedisStreams> => {
  connection ??= (async () => {
    const streams = redisStreams(config.REDIS_URL);
    await streams.connect();
    return streams;
  })().catch((error: unknown) => {
    connection = undefined; // retry the connection on the next event
    throw error;
  });
  return connection;
};

export const publishPersistenceEvent = async (event: DbStorageEvent): Promise<void> => {
  try {
    const streams = await getStreams();
    await streams.publish(REDIS_STREAMS.DB_STORAGE, event, DB_STORAGE_CONFIG.STREAM_MAX_LEN);
  } catch (streamError) {
    console.error('Persistence stream unavailable, writing to Convex directly:', streamError);
    try {
      await applyPersistenceEvent(getDb(), event);
    } catch (dbError) {
      console.error('Failed to persist engine event:', event, dbError);
    }
  }
};

export const closePersistenceEvents = async (): Promise<void> => {
  if (connection !== undefined) {
    const streams = await connection.catch(() => undefined);
    await streams?.disconnect();
  }
};
