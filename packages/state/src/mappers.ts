import { priceNormalizer } from '@repo/trading-core';
import type { BackendClosedTrade, BackendOpenTrade } from '@repo/types';

import { getOrderPnl, toTradeSide } from './domain';
import type { CloseOrder, OpenOrder } from './model';

const price = (value?: number | string | null): number | null =>
  priceNormalizer.normalizeStreamPriceValue(value);

const leverageOf = (value: unknown): number => {
  const leverage = Number(value);
  return Number.isFinite(leverage) && leverage > 0 ? leverage : 1;
};

export const toOpenOrder = (trade: BackendOpenTrade): OpenOrder => {
  const openPrice = price(trade.openPrice) ?? 0;
  const currentPrice = price(trade.currentPrice) ?? openPrice;
  const type = toTradeSide(trade.type);
  return {
    id: trade.orderId,
    symbol: trade.symbol.toUpperCase(),
    type,
    volume: trade.quantity,
    leverage: leverageOf(trade.leverage),
    openPrice,
    currentPrice,
    openTime: trade.openTime ?? '',
    takeProfit: price(trade.takeProfit),
    stopLoss: price(trade.stopLoss),
    slippage: trade.slippage ?? trade.stippage ?? null,
    pnl: getOrderPnl({ type, volume: trade.quantity, openPrice }, currentPrice),
    status: 'open',
  };
};

export const toCloseOrder = (trade: BackendClosedTrade): CloseOrder => ({
  id: trade.orderId,
  symbol: trade.symbol.toUpperCase(),
  type: toTradeSide(trade.type),
  volume: trade.quantity,
  leverage: leverageOf(trade.leverage),
  openPrice: price(trade.openPrice) ?? 0,
  closePrice: price(trade.closePrice) ?? 0,
  openTime: trade.openTime ?? '',
  closeTime: trade.closeTime ?? '',
  takeProfit: price(trade.takeProfit),
  stopLoss: price(trade.stopLoss),
  slippage: trade.slippage ?? trade.stippage ?? null,
  pnl: Number.isFinite(Number(trade.profitLoss)) ? Number(trade.profitLoss) : 0,
  closeReason: trade.closeReason ?? 'manual',
  status: 'closed',
});
