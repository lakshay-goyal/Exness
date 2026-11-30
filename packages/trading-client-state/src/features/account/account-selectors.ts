import { createSelector } from '@reduxjs/toolkit';
import type { AccountMetrics } from '@repo/shared-contracts/trading-client-state/store/trading-state-selectors';

import type { TradingState } from '../../store/trading-store-contracts';
import {
  selectFloatingPnl,
  selectOpenCount,
  selectRealizedPnl,
  selectReservedMargin,
} from '../orders/order-selectors';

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
