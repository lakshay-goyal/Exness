import type {
  ReadGroupOptions,
  StreamEntry,
} from '@repo/shared-contracts/utils/redis-streams-client';
import { createClient, type RedisClientType } from 'redis';

import { DB_STORAGE_CONFIG } from '../../constants/index';

// Every entry carries its JSON payload in a single `message` field.
const PAYLOAD_FIELD = 'message';

const parsePayload = (message: Record<string, string>): unknown => {
  const raw = message[PAYLOAD_FIELD];
  if (raw === undefined) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/** Redis Streams connection and JSON-payload adapter with consumer-group reads and explicit acknowledgments. */
class RedisStreamsClient {
  private readonly client: RedisClientType;
  private readonly groups = new Set<string>();

  constructor(url: string) {
    this.client = createClient({ url });
    this.client.on('error', (err: Error) => {
      console.error(`Redis client error: ${String(err)}`);
    });
  }

  async connect(): Promise<void> {
    if (!this.client.isOpen) {
      await this.client.connect();
    }
  }

  // Immediate close: a graceful QUIT would wait behind an in-flight blocking
  // XREADGROUP (up to BLOCK ms) and outlive the container's SIGTERM grace period.
  async disconnect(): Promise<void> {
    if (this.client.isOpen) {
      this.client.destroy();
    }
    await Promise.resolve();
  }

  async publish(
    stream: string,
    data: unknown,
    maxLen: number = DB_STORAGE_CONFIG.STREAM_MAX_LEN,
  ): Promise<string> {
    return this.client.xAdd(
      stream,
      '*',
      { [PAYLOAD_FIELD]: JSON.stringify(data) },
      { TRIM: { strategy: 'MAXLEN', strategyModifier: '~', threshold: maxLen } },
    );
  }

  async ensureConsumerGroup(stream: string, group: string): Promise<void> {
    const key = `${stream}:${group}`;
    if (this.groups.has(key)) {
      return;
    }
    try {
      // '0' so a brand-new group also picks up entries written before it existed.
      await this.client.xGroupCreate(stream, group, '0', { MKSTREAM: true });
    } catch (error: unknown) {
      if (!(error instanceof Error && error.message.includes('BUSYGROUP'))) {
        throw error;
      }
    }
    this.groups.add(key);
  }

  async readGroup<T = unknown>(options: ReadGroupOptions): Promise<StreamEntry<T | null>[]> {
    const { stream, group, consumer, blockMs, count, pending = false } = options;
    await this.ensureConsumerGroup(stream, group);

    const response = await this.client.xReadGroup(
      group,
      consumer,
      [{ key: stream, id: pending ? '0' : '>' }],
      pending ? { COUNT: count } : { BLOCK: blockMs, COUNT: count },
    );

    const messages = response?.[0]?.messages ?? [];
    return messages.map(({ id, message }) => ({ id, data: parsePayload(message) as T | null }));
  }

  async ack(stream: string, group: string, ids: string[]): Promise<void> {
    if (ids.length > 0) {
      await this.client.xAck(stream, group, ids);
    }
  }
}

export type { RedisStreamsClient };

/** Constructs a disconnected Redis Streams client; callers connect it when stream work begins. */
export const createRedisStreamsClient = (url: string): RedisStreamsClient =>
  new RedisStreamsClient(url);

export type { StreamEntry } from '@repo/shared-contracts/utils/redis-streams-client';
