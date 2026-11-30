import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import type {
  ListState,
  TradesState,
} from '@repo/shared-contracts/trading-client-state/features/orders/trade-orders-slice';

import { describeError, isCanceledError } from '../../shared/errors/trading-request-errors';
import type { CloseOrder, OpenOrder } from '../../shared/models/trading-view-models';
import { reconcilePolledEntitiesById } from '../../shared/state/reconcile-polled-entities';
import { accountDataInvalidated } from '../account/actions';
import { sessionEnded, sessionStarted } from '../session/authenticated-session-slice';
import { openOrderRemoved } from './order-actions';
import { closeOrder, createOrder, fetchClosedOrders, fetchOpenOrders } from './order-requests';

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
        state.open.items = reconcilePolledEntitiesById(
          state.open.items as OpenOrder[],
          action.payload,
        );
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
        state.closed.items = reconcilePolledEntitiesById(
          state.closed.items as CloseOrder[],
          action.payload,
        );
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

export {
  closeOrder,
  createOrder,
  fetchClosedOrders,
  fetchOpenOrders,
  refreshAccount,
} from './order-requests';
