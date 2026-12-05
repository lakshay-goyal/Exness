import type {
  ReadGroupOptions,
  StreamEntry,
} from '@repo/shared-contracts/utils/redis-streams-client';
import { createClient, type RedisClientOptions, type RedisClientType } from 'redis';

import { DB_STORAGE_CONFIG } from '../../constants/index';

// Every entry carries its JSON payload in a single `message` field.
const PAYLOAD_FIELD = 'message';

const parsePayload = (message: Record<string, string> | null): unknown => {
  const raw = message?.[PAYLOAD_FIELD];
  if (raw === undefined) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

// Raw RESP2 field list [k1, v1, k2, v2, ...] → record. A pending entry whose
// stream data was trimmed away (XADD MAXLEN) comes back as `[id, nil]`; it is
// returned as `null` so the caller can acknowledge it instead of wedging.
const toFieldRecord = (fields: unknown): Record<string, string> | null => {
  if (!Array.isArray(fields)) {
    return null;
  }
  const record: Record<string, string> = {};
  for (let index = 0; index + 1 < fields.length; index += 2) {
    record[String(fields[index])] = String(fields[index + 1]);
  }
  return record;
};

// Raw XREADGROUP reply: nil, or [[streamName, [[id, fields | nil], ...]], ...].
// Parsed here instead of through node-redis's reply transform, which throws on
// a nil field list and would fail every retry of the same pending entry.
const parseReadGroupReply = (
  reply: unknown,
): Array<{ id: string; message: Record<string, string> | null }> => {
  if (!Array.isArray(reply)) {
    return [];
  }
  const [firstStream] = reply as unknown[];
  const entries: unknown = Array.isArray(firstStream) ? firstStream[1] : undefined;
  if (!Array.isArray(entries)) {
    return [];
  }
  return entries.flatMap((entry: unknown) => {
    if (!Array.isArray(entry) || entry[0] === undefined || entry[0] === null) {
      return [];
    }
    return [{ id: String(entry[0]), message: toFieldRecord(entry[1]) }];
  });
};

const isMissingGroupError = (error: unknown): boolean =>
  error instanceof Error && error.message.startsWith('NOGROUP');

/** Redis Streams connection and JSON-payload adapter with consumer-group reads and explicit acknowledgments. */
class RedisStreamsClient {
  private readonly client: RedisClientType;
  private readonly groups = new Set<string>();

  constructor(url: string, options: Omit<RedisClientOptions, 'url'> = {}) {
    this.client = createClient({ ...options, url }) as RedisClientType;
    this.client.on('error', (err: Error) => {
      console.error(`Redis client error: ${String(err)}`);
    });
  }

  /** False once the client was destroyed or gave up reconnecting; such a client must be replaced. */
  get isOpen(): boolean {
    return this.client.isOpen;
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
    const { stream, group } = options;
    await this.ensureConsumerGroup(stream, group);

    let reply: unknown;
    try {
      reply = await this.sendReadGroup(options);
    } catch (error: unknown) {
      if (!isMissingGroupError(error)) {
        throw error;
      }
      // Redis lost the stream or group (restart without persistence, FLUSHALL):
      // forget the cached group, recreate it and read once more.
      this.groups.delete(`${stream}:${group}`);
      await this.ensureConsumerGroup(stream, group);
      reply = await this.sendReadGroup(options);
    }

    return parseReadGroupReply(reply).map(({ id, message }) => ({
      id,
      data: parsePayload(message) as T | null,
    }));
  }

  async ack(stream: string, group: string, ids: string[]): Promise<void> {
    if (ids.length > 0) {
      await this.client.xAck(stream, group, ids);
    }
  }

  private async sendReadGroup({
    stream,
    group,
    consumer,
    blockMs,
    count,
    pending = false,
  }: ReadGroupOptions): Promise<unknown> {
    const args = ['XREADGROUP', 'GROUP', group, consumer, 'COUNT', String(count)];
    if (!pending) {
      args.push('BLOCK', String(blockMs));
    }
    args.push('STREAMS', stream, pending ? '0' : '>');
    return this.client.sendCommand(args);
  }
}

export type { RedisStreamsClient };

/** Constructs a disconnected Redis Streams client; callers connect it when stream work begins. Options (socket, offline queue) are passed to node-redis. */
export const createRedisStreamsClient = (
  url: string,
  options?: Omit<RedisClientOptions, 'url'>,
): RedisStreamsClient => new RedisStreamsClient(url, options);

export type { StreamEntry } from '@repo/shared-contracts/utils/redis-streams-client';
