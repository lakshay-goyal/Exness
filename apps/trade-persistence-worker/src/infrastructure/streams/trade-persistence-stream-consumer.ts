import { DB_STORAGE_CONFIG, REDIS_STREAMS } from '@repo/utils';
import { config } from '@repo/utils/env';
import { createRedisStreamsClient, type StreamEntry } from '@repo/utils/redis-streams';

import { persistValidatedTradingEvent } from '../../features/persistence/persist-trading-event.handler.js';

const sleep = async (ms: number): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, ms));
};

// Consumes engine persistence events from the Upstash stream with a consumer
// group: entries are acknowledged only after Convex accepted them, so a crash
// or Convex outage redelivers instead of losing writes (at-least-once; the
// Convex writes are idempotent).
/** Consumes Redis account/history events, retries unacknowledged work, and acknowledges only entries accepted by Convex. */
export class TradePersistenceStreamConsumer {
  private readonly streams = createRedisStreamsClient(config.REDIS_URL);
  private readonly consumer = DB_STORAGE_CONFIG.CONSUMER_NAME;
  private running = false;

  async start(): Promise<void> {
    await this.streams.connect();
    this.running = true;
    console.info(`DBstorage consuming ${REDIS_STREAMS.DB_STORAGE} as ${this.consumer}`);

    // Drain anything this consumer received but never acknowledged.
    let pending = true;
    while (this.isRunning()) {
      try {
        const entries = await this.streams.readGroup({
          stream: REDIS_STREAMS.DB_STORAGE,
          group: DB_STORAGE_CONFIG.CONSUMER_GROUP,
          consumer: this.consumer,
          blockMs: DB_STORAGE_CONFIG.BLOCK_MS,
          count: DB_STORAGE_CONFIG.BATCH_SIZE,
          pending,
        });
        if (pending && entries.length === 0) {
          pending = false;
          continue;
        }
        await this.persistAndAcknowledgeEntries(entries);
      } catch (error) {
        if (!this.isRunning()) break;
        console.error('DBstorage read/process failed, retrying:', error);
        pending = true; // retry unacknowledged entries first
        await sleep(DB_STORAGE_CONFIG.ERROR_RETRY_DELAY_MS);
      }
    }
  }

  // Read through a method because stop() can change the flag across an await.
  private isRunning(): boolean {
    return this.running;
  }

  async stop(): Promise<void> {
    this.running = false;
    await this.streams.disconnect();
  }

  private async persistAndAcknowledgeEntries(entries: StreamEntry[]): Promise<void> {
    const acknowledged: string[] = [];
    try {
      for (const entry of entries) {
        await persistValidatedTradingEvent(entry.data);
        acknowledged.push(entry.id);
      }
    } finally {
      await this.streams.ack(
        REDIS_STREAMS.DB_STORAGE,
        DB_STORAGE_CONFIG.CONSUMER_GROUP,
        acknowledged,
      );
    }
  }
}
