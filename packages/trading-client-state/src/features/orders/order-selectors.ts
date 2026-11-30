import { createSelector } from '@reduxjs/toolkit';

import type { CloseOrder, OpenOrder } from '../../shared/models/trading-view-models';
import type { TradingState } from '../../store/trading-store-contracts';
import { selectAssetsMap, selectSelectedSymbol } from '../market-data/market-selectors';
import {
  findAssetForSymbol,
  getExitPrice,
  getOrderMargin,
  getOrderPnl,
  isSameMarket,
} from './client-order-calculations';

/* ---------------------------------------------------------------- trades */

const selectOpenOrdersRaw = (state: TradingState): OpenOrder[] => state.trades.open.items;

export const selectClosedOrders = (state: TradingState): CloseOrder[] => state.trades.closed.items;

export const selectOpenLoading = (state: TradingState): boolean => !state.trades.open.loaded;

export const selectClosedLoading = (state: TradingState): boolean => !state.trades.closed.loaded;

export const selectOpenError = (state: TradingState): string | null => state.trades.open.error;

export const selectClosedError = (state: TradingState): string | null => state.trades.closed.error;

export const selectCreatingSide = (state: TradingState): 'buy' | 'sell' | null =>
  state.trades.creatingSide;

export const selectCreatingOrder = (state: TradingState): boolean =>
  state.trades.creatingSide !== null;

export const selectClosingIds = (state: TradingState): string[] => state.trades.closingIds;

export const selectIsClosing = (state: TradingState, orderId: string): boolean =>
  state.trades.closingIds.includes(orderId);

/**
 * Open orders marked to the live quote (Buy closes on bid, Sell on ask).
 * Rows whose mark did not move keep their previous object, and the array is
 * reused when no row changed, so ticks on other markets do not re-render rows.
 */
export const selectLiveOpenOrders = (() => {
  const cache = new WeakMap<OpenOrder, OpenOrder>();
  let previous: OpenOrder[] = [];

  return createSelector([selectOpenOrdersRaw, selectAssetsMap], (orders, assets) => {
    const next = orders.map((order) => {
      const live = findAssetForSymbol(order.symbol, assets);
      const currentPrice = live !== undefined ? getExitPrice(order.type, live) : order.currentPrice;
      const cached = cache.get(order);
      if (cached?.currentPrice === currentPrice) return cached;
      const marked = { ...order, currentPrice, pnl: getOrderPnl(order, currentPrice) };
      cache.set(order, marked);
      return marked;
    });
    const unchanged =
      next.length === previous.length && next.every((order, index) => order === previous[index]);
    if (!unchanged) previous = next;
    return previous;
  });
})();

export const selectOpenCount = (state: TradingState): number => state.trades.open.items.length;

export const selectClosedCount = (state: TradingState): number => state.trades.closed.items.length;

export const selectLiveOpenOrderById = (state: TradingState, id: string): OpenOrder | undefined =>
  selectLiveOpenOrders(state).find((order) => order.id === id);

export const selectClosedOrderById = (state: TradingState, id: string): CloseOrder | undefined =>
  state.trades.closed.items.find((order) => order.id === id);

export const selectFloatingPnl = createSelector([selectLiveOpenOrders], (orders) =>
  orders.reduce((total, order) => total + order.pnl, 0),
);

export const selectRealizedPnl = createSelector([selectClosedOrders], (orders) =>
  orders.reduce((total, order) => total + order.pnl, 0),
);

export const selectReservedMargin = createSelector([selectOpenOrdersRaw], (orders) =>
  orders.reduce((total, order) => total + getOrderMargin(order), 0),
);

/** Open positions on the given market (defaults to the selected one). */
export const selectChartPositions = createSelector(
  [selectLiveOpenOrders, selectSelectedSymbol],
  (orders, symbol) =>
    symbol === null ? [] : orders.filter((order) => isSameMarket(order.symbol, symbol)),
);
