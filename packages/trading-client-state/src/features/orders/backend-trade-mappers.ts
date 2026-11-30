import type { BackendClosedTrade, BackendOpenTrade } from '@repo/shared-contracts';
import { priceNormalizer } from '@repo/trading-domain';

import type { CloseOrder, OpenOrder } from '../../shared/models/trading-view-models';
import { getOrderPnl, toTradeSide } from './client-order-calculations';

const price = (value?: number | string | null): number | null =>
  priceNormalizer.normalizeStreamPriceValue(value);

const leverageOf = (value: unknown): number => {
  const leverage = Number(value);
  return Number.isFinite(leverage) && leverage > 0 ? leverage : 1;
};

/** Converts a backend open-trade record into the client view model, including normalized prices and live P/L. */
export const mapBackendTradeToOpenOrder = (trade: BackendOpenTrade): OpenOrder => {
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

/** Converts persisted trade history into the client closed-order view model, including legacy slippage field support. */
export const mapBackendTradeToClosedOrder = (trade: BackendClosedTrade): CloseOrder => ({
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
