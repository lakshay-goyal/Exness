import {
  getBinanceCombinedBookTickerUrl,
  marketSymbolMapper,
  orderCalculator,
  parseBinanceBookTickerMessage,
  priceNormalizer,
} from '@repo/trading-domain';
import { BINANCE_CONFIG } from '@repo/utils/constants';
import WebSocket from 'ws';

import { type Prices, prices } from '../engine-state/live-execution-prices.js';
import { openOrders } from '../engine-state/open-and-closed-orders.js';
import { settleAndCloseOpenOrder } from '../orders/close-order.handler.js';

const MAX_RECONNECT_DELAY_MS = BINANCE_CONFIG.ENGINE_RECONNECT_MAX_MS;

export class BinanceMarketDataService {
  private ws: WebSocket | undefined;
  private reconnectAttempts = 0;
  private stopped = false;

  start(): void {
    this.stopped = false;
    this.connect();
  }

  stop(): void {
    this.stopped = true;
    this.ws?.close();
  }

  get connected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  // The engine container runs indefinitely and Binance drops every stream
  // connection after 24h, so the feed reconnects with exponential backoff —
  // otherwise SL/TP monitoring would silently stop.
  private connect(): void {
    const ws = new WebSocket(getBinanceCombinedBookTickerUrl());
    this.ws = ws;

    ws.on('open', () => {
      this.reconnectAttempts = 0;
      console.info('Engine connected to Binance bookTicker streams');
    });

    ws.on('error', (err: Error) => {
      console.error('Engine Binance WebSocket error:', err);
    });

    ws.on('close', () => {
      if (this.stopped) return;
      const delay = Math.min(
        BINANCE_CONFIG.RECONNECT_BASE_MS * 2 ** this.reconnectAttempts,
        MAX_RECONNECT_DELAY_MS,
      );
      this.reconnectAttempts++;
      console.error(`Binance WebSocket closed; reconnecting in ${delay}ms`);
      setTimeout(() => {
        if (!this.stopped) this.connect();
      }, delay);
    });

    ws.on('message', (data: WebSocket.RawData) => {
      this.handleMessage(data).catch((error: unknown) => {
        console.error('Error handling Binance market data:', error);
      });
    });
  }

  private async handleMessage(data: WebSocket.RawData): Promise<void> {
    const buffer = Array.isArray(data)
      ? Buffer.concat(data)
      : Buffer.isBuffer(data)
        ? data
        : Buffer.from(data);
    const parsed = parseBinanceBookTickerMessage(JSON.parse(buffer.toString()));
    if (!parsed) return;

    const update: Prices = {
      asset: parsed.asset,
      price: parsed.price,
      bidValue: parsed.bid,
      askValue: parsed.ask,
      decimal: 8,
      updatedAt: Date.now(),
    };

    prices.splice(0, prices.length, ...priceNormalizer.upsertPrice(prices, update));
    await this.closeTriggeredOrders(parsed.asset);
  }

  private async closeTriggeredOrders(updatedAsset: string): Promise<void> {
    const ordersToCheck = openOrders.filter(
      (order) => marketSymbolMapper.getPriceAssetName(order.symbol) === updatedAsset,
    );

    for (const order of ordersToCheck) {
      const priceData = prices.find((price) => price.asset === updatedAsset);
      if (!priceData) continue;

      const triggerPrice = orderCalculator.getTriggerPrice(order, priceData);
      const closeReason = orderCalculator.getCloseReason(order, triggerPrice);
      if (!closeReason) continue;

      await settleAndCloseOpenOrder({ orderId: order.orderId, userId: order.userId, closeReason });
    }
  }
}
