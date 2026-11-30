import { createAsyncThunk } from '@reduxjs/toolkit';
import type { CreateOrderArgs } from '@repo/shared-contracts/trading-client-state/features/orders/trade-orders-slice';

import { describeError } from '../../shared/errors/trading-request-errors';
import type { CloseOrder, OpenOrder } from '../../shared/models/trading-view-models';
import type { TradingThunkConfig } from '../../store/trading-store-contracts';
import { fetchBalance } from '../account/account-balance-slice';
import { accountDataInvalidated } from '../account/actions';
import { ticketReset } from '../order-ticket/order-ticket-draft-slice';
import { validateOrderTicketForSubmission } from '../order-ticket/order-ticket-validation';
import { mapBackendTradeToClosedOrder, mapBackendTradeToOpenOrder } from './backend-trade-mappers';
import { openOrderRemoved } from './order-actions';

const isAuthenticated = (state: { session: { status: string } }): boolean =>
  state.session.status === 'authenticated';

export const fetchOpenOrders = createAsyncThunk<OpenOrder[], undefined, TradingThunkConfig>(
  'trades/fetchOpen',
  async (_, { getState, signal, extra }) => {
    const trades = await extra.gateway.fetchOpenTrades({ token: getState().session.token, signal });
    return trades.map(mapBackendTradeToOpenOrder);
  },
  {
    condition: (_, { getState }) => {
      const state = getState();
      return isAuthenticated(state) && state.trades.open.requestId === null;
    },
  },
);

export const fetchClosedOrders = createAsyncThunk<CloseOrder[], undefined, TradingThunkConfig>(
  'trades/fetchClosed',
  async (_, { getState, signal, extra }) => {
    const trades = await extra.gateway.fetchClosedTrades({
      token: getState().session.token,
      signal,
    });
    return trades.map(mapBackendTradeToClosedOrder);
  },
  {
    condition: (_, { getState }) => {
      const state = getState();
      return isAuthenticated(state) && state.trades.closed.requestId === null;
    },
  },
);

/** Balance, open and closed orders in one go (pull-to-refresh, first load). */
export const refreshAccount = createAsyncThunk<undefined, undefined, TradingThunkConfig>(
  'trades/refreshAccount',
  async (_, { dispatch }) => {
    await Promise.all([
      dispatch(fetchOpenOrders()),
      dispatch(fetchClosedOrders()),
      dispatch(fetchBalance()),
    ]);
    return undefined;
  },
);

/** Validates the ticket against the live quote, places the order, then refreshes. */
export const createOrder = createAsyncThunk<
  { orderId?: string },
  CreateOrderArgs,
  TradingThunkConfig
>(
  'trades/create',
  async ({ side, symbol }, { getState, dispatch, extra, rejectWithValue }) => {
    const state = getState();
    if (!isAuthenticated(state)) return rejectWithValue('You need to sign in to trade.');

    const marketSymbol = symbol ?? state.market.selectedSymbol;
    const asset = marketSymbol === null ? undefined : state.market.assets[marketSymbol];
    const result = validateOrderTicketForSubmission(state.ticket, asset, side);
    if (!result.ok) return rejectWithValue(result.error);

    const created = await extra.gateway
      .createTrade(result.body, { token: state.session.token })
      .catch((error: unknown) => describeError(error, 'Error creating order. Please try again.'));
    if (typeof created === 'string') return rejectWithValue(created);

    dispatch(ticketReset());
    // Polls already in flight started before this order existed: drop their result.
    dispatch(accountDataInvalidated());
    await Promise.all([dispatch(fetchOpenOrders()), dispatch(fetchBalance())]);
    return created;
  },
  { condition: (_, { getState }) => getState().trades.creatingSide === null },
);

export const closeOrder = createAsyncThunk<undefined, string, TradingThunkConfig>(
  'trades/close',
  async (orderId, { getState, dispatch, extra, rejectWithValue }) => {
    const state = getState();
    if (!isAuthenticated(state)) return rejectWithValue('You need to sign in to trade.');

    try {
      await extra.gateway.closeTrade(orderId, { token: state.session.token });
    } catch (error) {
      return rejectWithValue(describeError(error, 'Error closing order. Please try again.'));
    }

    dispatch(openOrderRemoved(orderId));
    dispatch(accountDataInvalidated());
    await Promise.all([
      dispatch(fetchOpenOrders()),
      dispatch(fetchClosedOrders()),
      dispatch(fetchBalance()),
    ]);
    return undefined;
  },
  { condition: (orderId, { getState }) => !getState().trades.closingIds.includes(orderId) },
);
