import { createAction, createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { accountDataInvalidated } from './actions';
import type { OrderSide } from '@repo/types';
import { describeError, isCanceledError } from '../errors';
import { toCloseOrder, toOpenOrder } from '../mappers';
import type { CloseOrder, OpenOrder } from '../model';
import { reconcileById } from '../reconcile';
import { validateTicket } from '../ticket-rules';
import type { TradingThunkConfig } from '../types';
import { fetchBalance } from './account';
import { sessionEnded, sessionStarted } from './session';
import { ticketReset } from './ticket';

export interface ListState<T> {
  items: T[];
  /** True once the first response arrived. Skeletons only show before this. */
  loaded: boolean;
  /** Id of the request whose result is accepted; null when idle. */
  requestId: string | null;
  error: string | null;
}

export interface TradesState {
  open: ListState<OpenOrder>;
  closed: ListState<CloseOrder>;
  /** Side of the order being placed, or null. One submit at a time. */
  creatingSide: OrderSide | null;
  /** Orders with a close request in flight (per row, not one global spinner). */
  closingIds: string[];
}

const emptyList = <T>(): ListState<T> => ({
  items: [],
  loaded: false,
  requestId: null,
  error: null,
});

const initialState: TradesState = {
  open: emptyList<OpenOrder>(),
  closed: emptyList<CloseOrder>(),
  creatingSide: null,
  closingIds: [],
};

/** Optimistic removal right after the backend confirms a close. */
const openOrderRemoved = createAction<string>('trades/openOrderRemoved');

const isAuthenticated = (state: { session: { status: string } }): boolean =>
  state.session.status === 'authenticated';

export const fetchOpenOrders = createAsyncThunk<OpenOrder[], undefined, TradingThunkConfig>(
  'trades/fetchOpen',
  async (_, { getState, signal, extra }) => {
    const trades = await extra.gateway.fetchOpenTrades({ token: getState().session.token, signal });
    return trades.map(toOpenOrder);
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
    return trades.map(toCloseOrder);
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

export interface CreateOrderArgs {
  side: OrderSide;
  /** Market to trade; defaults to the selected market. */
  symbol?: string;
}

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
    const result = validateTicket(state.ticket, asset, side);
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

const tradesSlice = createSlice({
  name: 'trades',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(accountDataInvalidated, (state) => {
        state.open.requestId = null;
        state.closed.requestId = null;
      })
      .addCase(openOrderRemoved, (state, action) => {
        state.open.items = state.open.items.filter((order) => order.id !== action.payload);
      })

      .addCase(fetchOpenOrders.pending, (state, action) => {
        state.open.requestId = action.meta.requestId;
      })
      .addCase(fetchOpenOrders.fulfilled, (state, action) => {
        if (state.open.requestId !== action.meta.requestId) return; // stale response
        state.open.requestId = null;
        state.open.loaded = true;
        state.open.error = null;
        state.open.items = reconcileById(state.open.items as OpenOrder[], action.payload);
      })
      .addCase(fetchOpenOrders.rejected, (state, action) => {
        if (state.open.requestId !== action.meta.requestId) return;
        state.open.requestId = null;
        // An aborted first load (unmount, app backgrounded) is not a result: keep showing loading.
        if (isCanceledError(action.error)) return;
        state.open.loaded = true;
        // Keep the rows we already have; a failed poll must not blank the table.
        state.open.error = describeError(action.error, 'Open orders are unavailable');
      })

      .addCase(fetchClosedOrders.pending, (state, action) => {
        state.closed.requestId = action.meta.requestId;
      })
      .addCase(fetchClosedOrders.fulfilled, (state, action) => {
        if (state.closed.requestId !== action.meta.requestId) return;
        state.closed.requestId = null;
        state.closed.loaded = true;
        state.closed.error = null;
        state.closed.items = reconcileById(state.closed.items as CloseOrder[], action.payload);
      })
      .addCase(fetchClosedOrders.rejected, (state, action) => {
        if (state.closed.requestId !== action.meta.requestId) return;
        state.closed.requestId = null;
        // An aborted first load (unmount, app backgrounded) is not a result: keep showing loading.
        if (isCanceledError(action.error)) return;
        state.closed.loaded = true;
        state.closed.error = describeError(action.error, 'Closed orders are unavailable');
      })

      .addCase(createOrder.pending, (state, action) => {
        state.creatingSide = action.meta.arg.side;
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.creatingSide = null;
      })
      .addCase(createOrder.rejected, (state) => {
        state.creatingSide = null;
      })

      .addCase(closeOrder.pending, (state, action) => {
        state.closingIds.push(action.meta.arg);
      })
      .addCase(closeOrder.fulfilled, (state, action) => {
        state.closingIds = state.closingIds.filter((id) => id !== action.meta.arg);
      })
      .addCase(closeOrder.rejected, (state, action) => {
        state.closingIds = state.closingIds.filter((id) => id !== action.meta.arg);
      })
      .addMatcher(isAnyOf(sessionStarted, sessionEnded), () => initialState);
  },
});

export default tradesSlice.reducer;
