import type { Dispatch } from '@reduxjs/toolkit';
import type {
  BinanceMarketPriceFeedOptions,
  SocketLike,
} from '@repo/shared-contracts/trading-client-state/features/market-data/binance-market-price-feed';
import {
  getBinanceCombinedBookTickerUrl,
  parseBinanceBookTickerMessage,
} from '@repo/trading-domain';
import { BINANCE_CONFIG, CLIENT_MARKET_CONFIG } from '@repo/utils/constants';

import type { MarketTick } from '../../shared/models/trading-view-models';
import { historySampled, ticksReceived } from './market-quotes-slice';

const defaultCreateSocket = (url: string): SocketLike =>
  new WebSocket(url) as unknown as SocketLike;

/**
 * Streams Binance bookTicker into the store. Messages are coalesced in a buffer
 * (latest tick per symbol) and flushed on a fixed cadence, so a burst of
 * messages turns into one store update instead of one render each. Reconnects
 * with exponential backoff. Returns a stop function.
 */
export const startBinanceMarketPriceFeed = (
  dispatch: Dispatch,
  options: BinanceMarketPriceFeedOptions = {},
): (() => void) => {
  const {
    url = getBinanceCombinedBookTickerUrl(),
    flushMs = CLIENT_MARKET_CONFIG.FLUSH_MS,
    historySampleMs = CLIENT_MARKET_CONFIG.HISTORY_SAMPLE_MS,
    reconnectBaseMs = BINANCE_CONFIG.RECONNECT_BASE_MS,
    reconnectMaxMs = CLIENT_MARKET_CONFIG.RECONNECT_MAX_MS,
    createSocket = defaultCreateSocket,
    now = Date.now,
  } = options;

  const buffer = new Map<string, MarketTick>();
  let socket: SocketLike | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined = undefined;
  let attempts = 0;
  let disposed = false;

  const connect = (): void => {
    const next = createSocket(url);
    socket = next;
    next.onopen = () => {
      attempts = 0;
    };
    next.onmessage = (event) => {
      try {
        const parsed = parseBinanceBookTickerMessage(JSON.parse(String(event.data)));
        if (parsed === null) return;
        buffer.set(parsed.asset, {
          symbol: parsed.asset,
          price: parsed.price,
          bid: parsed.bid,
          ask: parsed.ask,
          at: now(),
        });
      } catch (error) {
        console.warn('Unable to parse Binance bookTicker tick:', error);
      }
    };
    next.onerror = () => {
      console.warn('Binance price socket error');
    };
    next.onclose = () => {
      if (disposed || socket !== next) return;
      const delay = Math.min(reconnectBaseMs * 2 ** attempts, reconnectMaxMs);
      attempts += 1;
      reconnectTimer = setTimeout(connect, delay);
    };
  };

  const flush = (): void => {
    if (buffer.size === 0) return;
    const ticks = Array.from(buffer.values());
    buffer.clear();
    dispatch(ticksReceived(ticks));
  };

  connect();
  const flushTimer = setInterval(flush, flushMs);
  const kickoff = setTimeout(() => dispatch(historySampled()), Math.min(400, historySampleMs));
  const sampleTimer = setInterval(() => dispatch(historySampled()), historySampleMs);

  return () => {
    disposed = true;
    clearInterval(flushTimer);
    clearInterval(sampleTimer);
    clearTimeout(kickoff);
    clearTimeout(reconnectTimer);
    socket?.close();
    socket = null;
  };
};

export type {
  BinanceMarketPriceFeedOptions,
  SocketLike,
} from '@repo/shared-contracts/trading-client-state/features/market-data/binance-market-price-feed';
