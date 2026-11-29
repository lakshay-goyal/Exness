import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import type { AccountState } from '@repo/types/state/slices/account';

import { describeError, isCanceledError } from '../errors';
import type { TradingThunkConfig } from '../types';
import { accountDataInvalidated } from './actions';
import { sessionEnded, sessionStarted } from './session';

const initialState: AccountState = {
  balance: null,
  balanceLoaded: false,
  balanceRequestId: null,
  error: null,
};

export const fetchBalance = createAsyncThunk<number, undefined, TradingThunkConfig>(
  'account/fetchBalance',
  async (_, { getState, signal, extra }) =>
    extra.gateway.fetchBalance({ token: getState().session.token, signal }),
  {
    condition: (_, { getState }) => {
      const state = getState();
      return state.session.status === 'authenticated' && state.account.balanceRequestId === null;
    },
  },
);

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBalance.pending, (state, action) => {
        state.balanceRequestId = action.meta.requestId;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        if (state.balanceRequestId !== action.meta.requestId) return;
        state.balanceRequestId = null;
        state.balanceLoaded = true;
        state.error = null;
        state.balance = Number.isFinite(action.payload) ? action.payload : null;
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        if (state.balanceRequestId !== action.meta.requestId) return;
        state.balanceRequestId = null;
        if (isCanceledError(action.error)) return;
        state.balanceLoaded = true;
        // Keep the last known balance on a transient failure instead of blanking the UI.
        state.error = describeError(action.error, 'Balance is unavailable');
      })
      .addCase(accountDataInvalidated, (state) => {
        state.balanceRequestId = null;
      })
      .addMatcher(isAnyOf(sessionStarted, sessionEnded), () => initialState);
  },
});

export default accountSlice.reducer;

export type { AccountState } from '@repo/types/state/slices/account';
