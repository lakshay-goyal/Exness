export interface StreamEntry<T = unknown> {
  id: string;
  data: T;
}

export interface RawStreamMessage {
  id: string;
  message: Record<string, string>;
}

export interface RawStreamResponse {
  name: string;
  messages: RawStreamMessage[];
}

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
