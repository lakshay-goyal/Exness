import { createClient, type RedisClientType } from 'redis';

// Redis Streams over the standard Redis protocol. In production REDIS_URL
// points at Upstash (`rediss://default:<password>@<host>:6379`); locally it is
// the redis:7 container. Only long-running container processes use this —
// the Worker never talks to Redis.
//
// Upstash bills per command, so the API is deliberately small: one XADD per
// event (with approximate MAXLEN trimming so the stream cannot grow forever)
// and long-blocking XREADGROUP reads on the consumer side.

export interface StreamEntry<T = unknown> {
  id: string;
  data: T;
}

interface RawStreamMessage {
  id: string;
  message: Record<string, string>;
}

interface RawStreamResponse {
  name: string;
  messages: RawStreamMessage[];
}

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

export interface ReadGroupOptions {
  stream: string;
  group: string;
  consumer: string;
  /** Milliseconds to block waiting for new entries (keep high on Upstash). */
  blockMs: number;
  count: number;
  /** Re-read this consumer's delivered-but-unacknowledged entries instead of new ones. */
  pending?: boolean;
}

class RedisStreams {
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

  async publish(stream: string, data: unknown, maxLen = 10_000): Promise<string> {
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

    const response = (await this.client.xReadGroup(
      group,
      consumer,
      [{ key: stream, id: pending ? '0' : '>' }],
      pending ? { COUNT: count } : { BLOCK: blockMs, COUNT: count },
    )) as RawStreamResponse[] | null;

    const messages = response?.[0]?.messages ?? [];
    return messages.map(({ id, message }) => ({ id, data: parsePayload(message) as T | null }));
  }

  async ack(stream: string, group: string, ids: string[]): Promise<void> {
    if (ids.length > 0) {
      await this.client.xAck(stream, group, ids);
    }
  }
}

export type { RedisStreams };

export const redisStreams = (url: string): RedisStreams => new RedisStreams(url);
