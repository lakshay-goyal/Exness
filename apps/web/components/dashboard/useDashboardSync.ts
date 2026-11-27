'use client';

import { useEffect } from 'react';
import { getBinanceCombinedBookTickerUrl, parseBinanceBookTickerMessage } from '@repo/trading-core';
import { sessionReset } from '@/lib/store/actions';
import { useAppDispatch } from '@/lib/store/hooks';
import { fetchBalance, tokenChanged } from '@/lib/store/slices/accountSlice';
import { historySampled, ticksReceived, type MarketTick } from '@/lib/store/slices/marketSlice';
import { fetchClosedOrders, fetchOpenOrders } from '@/lib/store/slices/tradesSlice';

/** How often buffered socket ticks are flushed into the store. */
const TICK_FLUSH_MS = 150;
const HISTORY_SAMPLE_MS = 1500;
const POLL_MS = 3000;
const RECONNECT_BASE_MS = 1000;
const RECONNECT_MAX_MS = 15000;

/**
 * Streams Binance bookTicker into the store. Socket messages are coalesced in a
 * buffer (latest tick per symbol) and flushed on a fixed cadence, so a burst of
 * messages turns into one store update instead of one React render each.
 * Reconnects with backoff if the socket drops.
 */
export function useMarketFeed(enabled: boolean): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!enabled) return;

    const buffer = new Map<string, MarketTick>();
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined = undefined;
    let attempts = 0;
    let disposed = false;

    const connect = () => {
      ws = new WebSocket(getBinanceCombinedBookTickerUrl());
      ws.onopen = () => {
        attempts = 0;
      };
      ws.onmessage = (event: MessageEvent<string>) => {
        try {
          const parsed = parseBinanceBookTickerMessage(JSON.parse(event.data));
          if (!parsed) return;
          buffer.set(parsed.asset, {
            symbol: parsed.asset,
            price: parsed.price,
            bid: parsed.bid,
            ask: parsed.ask,
            at: Date.now(),
          });
        } catch (socketError) {
          console.error('Unable to parse Binance bookTicker tick:', socketError);
        }
      };
      ws.onclose = () => {
        if (disposed) return;
        const delay = Math.min(RECONNECT_BASE_MS * 2 ** attempts, RECONNECT_MAX_MS);
        attempts += 1;
        reconnectTimer = setTimeout(connect, delay);
      };
    };

    const flush = () => {
      if (buffer.size === 0) return;
      const ticks = Array.from(buffer.values());
      buffer.clear();
      dispatch(ticksReceived(ticks));
    };

    connect();
    const flushTimer = setInterval(flush, TICK_FLUSH_MS);
    const kickoff = setTimeout(() => dispatch(historySampled()), 400);
    const sampleTimer = setInterval(() => dispatch(historySampled()), HISTORY_SAMPLE_MS);

    return () => {
      disposed = true;
      clearInterval(flushTimer);
      clearInterval(sampleTimer);
      clearTimeout(kickoff);
      clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [dispatch, enabled]);
}

/**
 * Keeps the auth token in the store and polls trades + balance in the
 * background. Polls never flip the UI back to a loading state; results are
 * reconciled so unchanged rows keep their identity.
 */
export function useTradeSync(token: string | null): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(tokenChanged(token));
    if (!token) {
      dispatch(sessionReset());
      return;
    }

    const inflight = new Set<{ abort: () => void }>();
    const track = (promise: { abort: () => void; finally: (cb: () => void) => unknown }) => {
      inflight.add(promise);
      promise.finally(() => inflight.delete(promise));
    };
    const refresh = () => {
      track(dispatch(fetchOpenOrders()));
      track(dispatch(fetchClosedOrders()));
      track(dispatch(fetchBalance()));
    };

    const kickoff = setTimeout(refresh, 100);
    const interval = setInterval(refresh, POLL_MS);

    return () => {
      clearTimeout(kickoff);
      clearInterval(interval);
      for (const request of inflight) request.abort();
    };
  }, [dispatch, token]);
}
