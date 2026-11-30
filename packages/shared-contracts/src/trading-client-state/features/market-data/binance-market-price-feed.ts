export interface SocketLike {
  onopen: ((event: unknown) => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  close: () => void;
}

export interface BinanceMarketPriceFeedOptions {
  url?: string;
  /** How often buffered ticks are flushed into the store. */
  flushMs?: number;
  historySampleMs?: number;
  reconnectBaseMs?: number;
  reconnectMaxMs?: number;
  createSocket?: (url: string) => SocketLike;
  now?: () => number;
}
