import { createAction, createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { isCanceledRequest } from '@/components/dashboard/format';
import type { CloseOrder, OpenOrder } from '@/components/dashboard/types';
import { sessionReset } from '../actions';
import {
  errorMessage,
  requestCloseOrder,
  requestClosedOrders,
  requestCreateOrder,
  requestOpenOrders,
} from '../api';
import { reconcileById } from '../reconcile';
import type { AppThunkConfig } from '../types';
import { fetchBalance } from './accountSlice';
import { ticketReset, validateTicket } from './ticketSlice';

type ListState<T> = {
  items: T[];
  /** True once the first response arrived. Skeletons only show before this. */
  loaded: boolean;
  /** Id of the request whose result we will accept; null when idle. */
  requestId: string | null;
  error: string | null;
};

type TradesState = {
  open: ListState<OpenOrder>;
  closed: ListState<CloseOrder>;
  creating: boolean;
  /** Orders with a close request in flight (per row, not one global spinner). */
  closingIds: string[];
};

const emptyList = <T>(): ListState<T> => ({
  items: [],
  loaded: false,
  requestId: null,
  error: null,
});

const initialState: TradesState = {
  open: emptyList<OpenOrder>(),
  closed: emptyList<CloseOrder>(),
  creating: false,
  closingIds: [],
};

/** Ignore results of requests that started before a mutation. */
const listsInvalidated = createAction('trades/listsInvalidated');
/** Optimistic removal right after the backend confirms a close. */
const openOrderRemoved = createAction<string>('trades/openOrderRemoved');

export const fetchOpenOrders = createAsyncThunk<OpenOrder[], undefined, AppThunkConfig>(
  'trades/fetchOpen',
  async (_, { getState, signal }) => requestOpenOrders(getState().account.token ?? '', signal),
  {
    condition: (_, { getState }) => {
      const state = getState();
      return Boolean(state.account.token) && state.trades.open.requestId === null;
    },
  },
);

export const fetchClosedOrders = createAsyncThunk<CloseOrder[], undefined, AppThunkConfig>(
  'trades/fetchClosed',
  async (_, { getState, signal }) => requestClosedOrders(getState().account.token ?? '', signal),
  {
    condition: (_, { getState }) => {
      const state = getState();
      return Boolean(state.account.token) && state.trades.closed.requestId === null;
    },
  },
);

/** Validates the ticket against the live quote, places the order, then refreshes. */
export const createOrder = createAsyncThunk<undefined, 'buy' | 'sell', AppThunkConfig>(
  'trades/create',
  async (side, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    const { token } = state.account;
    if (!token) return rejectWithValue('You need to sign in to trade.');

    const symbol = state.market.selectedSymbol;
    const asset = symbol ? state.market.assets[symbol] : undefined;
    const result = validateTicket(state.ticket, asset, side);
    if (!result.ok) return rejectWithValue(result.error);

    try {
      const ok = await requestCreateOrder(token, result.body);
      if (!ok) return rejectWithValue('Failed to create order.');
    } catch (error) {
      console.error('Error creating order:', error);
      return rejectWithValue(errorMessage(error, 'Error creating order. Please try again.'));
    }

    dispatch(ticketReset());
    // Polls already in flight started before this order existed: drop their result.
    dispatch(listsInvalidated());
    await Promise.all([dispatch(fetchOpenOrders()), dispatch(fetchBalance())]);
  },
  { condition: (_, { getState }) => !getState().trades.creating },
);

export const closeOrder = createAsyncThunk<undefined, string, AppThunkConfig>(
  'trades/close',
  async (orderId, { getState, dispatch, rejectWithValue }) => {
    const { token } = getState().account;
    if (!token) return rejectWithValue('You need to sign in to trade.');

    try {
      const ok = await requestCloseOrder(token, orderId);
      if (!ok) return rejectWithValue('Failed to close order.');
    } catch (error) {
      console.error('Error closing order:', error);
      return rejectWithValue(errorMessage(error, 'Error closing order. Please try again.'));
    }

    dispatch(openOrderRemoved(orderId));
    dispatch(listsInvalidated());
    await Promise.all([
      dispatch(fetchOpenOrders()),
      dispatch(fetchClosedOrders()),
      dispatch(fetchBalance()),
    ]);
  },
  { condition: (orderId, { getState }) => !getState().trades.closingIds.includes(orderId) },
);

const tradesSlice = createSlice({
  name: 'trades',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sessionReset, () => initialState)
      .addCase(listsInvalidated, (state) => {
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
        state.open.loaded = true;
        // Keep the rows we already have; a failed poll must not blank the table.
        if (!isCanceledRequest(action.error)) {
          state.open.error = action.error.message ?? 'Open orders are unavailable';
          console.warn('Open orders are unavailable:', action.error.message);
        }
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
        state.closed.loaded = true;
        if (!isCanceledRequest(action.error)) {
          state.closed.error = action.error.message ?? 'Closed orders are unavailable';
          console.warn('Closed orders are unavailable:', action.error.message);
        }
      })

      .addCase(createOrder.pending, (state) => {
        state.creating = true;
      })
      .addCase(createOrder.fulfilled, (state) => {
        state.creating = false;
      })
      .addCase(createOrder.rejected, (state) => {
        state.creating = false;
      })

      .addCase(closeOrder.pending, (state, action) => {
        state.closingIds.push(action.meta.arg);
      })
      .addCase(closeOrder.fulfilled, (state, action) => {
        state.closingIds = state.closingIds.filter((id) => id !== action.meta.arg);
      })
      .addCase(closeOrder.rejected, (state, action) => {
        state.closingIds = state.closingIds.filter((id) => id !== action.meta.arg);
      });
  },
});

export default tradesSlice.reducer;
