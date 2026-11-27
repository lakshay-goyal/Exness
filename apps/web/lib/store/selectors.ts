import { createSelector } from '@reduxjs/toolkit';
import {
  findLiveAssetForOrder,
  getLiveAssetCandidates,
  getOrderMargin,
  getOrderPnl,
} from '@/components/dashboard/format';
import type { CloseOrder, CryptoAsset, OpenOrder } from '@/components/dashboard/types';
import type { RootState } from './index';
import { parseDraftPrice } from './slices/ticketSlice';

/* ---------------------------------------------------------------- market */

export const selectAssetsMap = (state: RootState) => state.market.assets;
export const selectHistory = (state: RootState) => state.market.history;
export const selectSelectedSymbol = (state: RootState) => state.market.selectedSymbol;
export const selectLastMarketUpdate = (state: RootState) => state.market.lastUpdate ?? undefined;
export const selectMarketConnected = (state: RootState) =>
  Object.keys(state.market.assets).length > 0;

export const selectSortedAssets = createSelector([selectAssetsMap], (assets) =>
  Object.values(assets).sort((a, b) => a.symbol.localeCompare(b.symbol)),
);

export const selectSelectedAsset = (state: RootState): CryptoAsset | null => {
  const symbol = state.market.selectedSymbol;
  return symbol ? (state.market.assets[symbol] ?? null) : null;
};

/* ---------------------------------------------------------------- trades */

const selectOpenOrdersRaw = (state: RootState) => state.trades.open.items;
export const selectClosedOrders = (state: RootState) => state.trades.closed.items;
export const selectOpenLoading = (state: RootState) => !state.trades.open.loaded;
export const selectClosedLoading = (state: RootState) => !state.trades.closed.loaded;
export const selectCreatingOrder = (state: RootState) => state.trades.creating;
export const selectClosingIds = (state: RootState) => state.trades.closingIds;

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
      const live = findLiveAssetForOrder(order, assets);
      const currentPrice = live ? (order.type === 'Buy' ? live.bid : live.ask) : order.currentPrice;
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

export const selectOpenCount = (state: RootState) => state.trades.open.items.length;
export const selectOpenOrderIds = createSelector([selectOpenOrdersRaw], (orders) =>
  orders.map((order) => order.id),
);

export const selectLiveOpenOrderById = (state: RootState, id: string): OpenOrder | undefined =>
  selectLiveOpenOrders(state).find((order) => order.id === id);

export const selectFloatingPnl = createSelector([selectLiveOpenOrders], (orders) =>
  orders.reduce((total, order) => total + order.pnl, 0),
);
export const selectRealizedPnl = createSelector([selectClosedOrders], (orders) =>
  orders.reduce((total, order) => total + (order.pnl || 0), 0),
);
const selectReservedMargin = createSelector([selectOpenOrdersRaw], (orders) =>
  orders.reduce((total, order) => total + getOrderMargin(order), 0),
);

/** Open positions on the currently charted market. */
export const selectChartPositions = createSelector(
  [selectLiveOpenOrders, selectSelectedSymbol],
  (orders, symbol) =>
    symbol ? orders.filter((order) => getLiveAssetCandidates(order.symbol).includes(symbol)) : [],
);

export const selectSelectedTrade = (state: RootState): OpenOrder | CloseOrder | null => {
  const selection = state.ui.selectedTrade;
  if (!selection) return null;
  if (selection.status === 'open') return selectLiveOpenOrderById(state, selection.id) ?? null;
  return state.trades.closed.items.find((order) => order.id === selection.id) ?? null;
};

/* --------------------------------------------------------------- account */

export const selectBalance = (state: RootState) => state.account.balance;
export const selectBalanceLoading = (state: RootState) =>
  Boolean(state.account.token) && !state.account.balanceLoaded;

/**
 * The backend balance is available cash after open-order margin is reserved.
 * Reserved margin is added back only for equity, not for the Balance label.
 */
export const selectAccountMetrics = createSelector(
  [selectBalance, selectReservedMargin, selectFloatingPnl, selectRealizedPnl, selectOpenCount],
  (balance, reservedMargin, floatingPnl, realizedPnl, openCount) => {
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

/* ---------------------------------------------------------------- ticket */

export const selectTicket = (state: RootState) => state.ticket;
export const selectDraftTakeProfit = (state: RootState) => parseDraftPrice(state.ticket.takeProfit);
export const selectDraftStopLoss = (state: RootState) => parseDraftPrice(state.ticket.stopLoss);
