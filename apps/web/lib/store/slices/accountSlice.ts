import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { isCanceledRequest } from '@/components/dashboard/format';
import { sessionReset } from '../actions';
import { requestBalance } from '../api';
import type { AppThunkConfig } from '../types';

type AccountState = {
  token: string | null;
  balance: number | null;
  /** True once the first balance response arrived; later polls refresh silently. */
  balanceLoaded: boolean;
  balanceRequestId: string | null;
};

const initialState: AccountState = {
  token: null,
  balance: null,
  balanceLoaded: false,
  balanceRequestId: null,
};

export const fetchBalance = createAsyncThunk<number | null, undefined, AppThunkConfig>(
  'account/fetchBalance',
  async (_, { getState, signal }) => {
    const { token } = getState().account;
    if (!token) return null;
    return requestBalance(token, signal);
  },
  {
    condition: (_, { getState }) => {
      const { token, balanceRequestId } = getState().account;
      return Boolean(token) && balanceRequestId === null;
    },
  },
);

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    tokenChanged(state, action: PayloadAction<string | null>) {
      if (state.token === action.payload) return;
      return { ...initialState, token: action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionReset, () => initialState)
      .addCase(fetchBalance.pending, (state, action) => {
        state.balanceRequestId = action.meta.requestId;
      })
      .addCase(fetchBalance.fulfilled, (state, action) => {
        if (state.balanceRequestId !== action.meta.requestId) return;
        state.balanceRequestId = null;
        state.balanceLoaded = true;
        state.balance = Number.isFinite(action.payload) ? action.payload : null;
      })
      .addCase(fetchBalance.rejected, (state, action) => {
        if (state.balanceRequestId !== action.meta.requestId) return;
        state.balanceRequestId = null;
        state.balanceLoaded = true;
        // Keep the last known balance on a transient failure instead of blanking the UI.
        if (!isCanceledRequest(action.error))
          console.warn('Balance is unavailable:', action.error.message);
      });
  },
});

export const { tokenChanged } = accountSlice.actions;
export default accountSlice.reducer;
