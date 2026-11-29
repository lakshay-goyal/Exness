import { createSelector } from '@reduxjs/toolkit';
import type { AccountMetrics } from '@repo/shared-contracts/trading-client-state/trading-state-selectors';

import {
  findAssetForSymbol,
  getExitPrice,
  getOrderMargin,
  getOrderPnl,
  isSameMarket,
} from './client-order-calculations';
import { parsePositiveOrderTicketPrice } from './order-ticket-validation';
import type { SessionStatus } from './slices/authenticated-session-slice';
import type { TicketState } from './slices/order-ticket-draft-slice';
import type { TradingState } from './trading-store-contracts';
import type {
  CloseOrder,
  CryptoAsset,
  OpenOrder,
  PriceHistory,
  SessionUser,
} from './trading-view-models';

/* --------------------------------------------------------------- session */

export const selectSessionStatus = (state: TradingState): SessionStatus => state.session.status;
export const selectSessionUser = (state: TradingState): SessionUser | null => state.session.user;
export const selectSessionToken = (state: TradingState): string | null => state.session.token;
export const selectIsAuthenticated = (state: TradingState): boolean =>
  state.session.status === 'authenticated';
/** True until a stored session has been restored or rejected. */
export const selectSessionPending = (state: TradingState): boolean =>
  state.session.status === 'unknown';

/* ---------------------------------------------------------------- market */

export const selectAssetsMap = (state: TradingState): Record<string, CryptoAsset> =>
  state.market.assets;
export const selectHistory = (state: TradingState): PriceHistory => state.market.history;
export const selectSelectedSymbol = (state: TradingState): string | null =>
  state.market.selectedSymbol;
export const selectLastMarketUpdate = (state: TradingState): number | undefined =>
  state.market.lastUpdate ?? undefined;
export const selectMarketConnected = (state: TradingState): boolean =>
  Object.keys(state.market.assets).length > 0;

export const selectSortedAssets = createSelector([selectAssetsMap], (assets) =>
  Object.values(assets).sort((a, b) => a.symbol.localeCompare(b.symbol)),
);

export const selectSelectedAsset = (state: TradingState): CryptoAsset | null => {
  const symbol = state.market.selectedSymbol;
  return symbol === null ? null : (state.market.assets[symbol] ?? null);
};

/** Live quote for any spelling of a symbol (route params, order symbols). */
export const selectAssetForSymbol = (state: TradingState, symbol: string): CryptoAsset | null =>
  symbol === '' ? null : (findAssetForSymbol(symbol, state.market.assets) ?? null);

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
export const selectOpenOrderIds = createSelector([selectOpenOrdersRaw], (orders) =>
  orders.map((order) => order.id),
);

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
const selectReservedMargin = createSelector([selectOpenOrdersRaw], (orders) =>
  orders.reduce((total, order) => total + getOrderMargin(order), 0),
);

/** Open positions on the given market (defaults to the selected one). */
export const selectChartPositions = createSelector(
  [selectLiveOpenOrders, selectSelectedSymbol],
  (orders, symbol) =>
    symbol === null ? [] : orders.filter((order) => isSameMarket(order.symbol, symbol)),
);

/* --------------------------------------------------------------- account */

export const selectBalance = (state: TradingState): number | null => state.account.balance;
export const selectBalanceLoading = (state: TradingState): boolean =>
  state.session.status === 'authenticated' && !state.account.balanceLoaded;
export const selectAccountError = (state: TradingState): string | null =>
  state.account.error ?? state.trades.open.error ?? state.trades.closed.error;

/**
 * The backend balance is cash after open-position margin is reserved.
 * Reserved margin is added back only for equity, not for the Balance label.
 */
const selectPositionTotals = createSelector(
  [selectReservedMargin, selectFloatingPnl, selectRealizedPnl, selectOpenCount],
  (reservedMargin, floatingPnl, realizedPnl, openCount) => ({
    reservedMargin,
    floatingPnl,
    realizedPnl,
    openCount,
  }),
);

export const selectAccountMetrics = createSelector(
  [selectBalance, selectPositionTotals],
  (balance, { reservedMargin, floatingPnl, realizedPnl, openCount }): AccountMetrics => {
    const equity = balance !== null ? balance + reservedMargin + floatingPnl : null;
    const freeMargin = balance !== null ? balance + floatingPnl : null;
    return {
      balance,
      equity,
      floatingPnl,
      reservedMargin,
      freeMargin,
      marginLevel: equity !== null && reservedMargin > 0 ? (equity / reservedMargin) * 100 : null,
      realizedPnl,
      openCount,
    };
  },
);

export const selectFreeMargin = (state: TradingState): number | null =>
  selectAccountMetrics(state).freeMargin;

/* ---------------------------------------------------------------- ticket */

export const selectTicket = (state: TradingState): TicketState => state.ticket;
export const selectDraftTakeProfit = (state: TradingState): number | undefined =>
  parsePositiveOrderTicketPrice(state.ticket.takeProfit);
export const selectDraftStopLoss = (state: TradingState): number | undefined =>
  parsePositiveOrderTicketPrice(state.ticket.stopLoss);

export type { AccountMetrics } from '@repo/shared-contracts/trading-client-state/trading-state-selectors';
