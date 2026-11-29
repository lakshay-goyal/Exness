import {
  createSlice,
  isAnyOf,
  type PayloadAction,
  type ThunkAction,
  type UnknownAction,
} from '@reduxjs/toolkit';
import type { ThunkExtra } from '../gateway';
import type { TradingState } from '../types';
import { symbolSelected } from './market';
import { sessionEnded, sessionStarted } from './session';

/** Raw order-ticket inputs, kept as strings exactly as typed. */
export interface TicketState {
  volume: string;
  leverage: string;
  takeProfit: string;
  stopLoss: string;
  slippage: string;
}

export type TicketField = keyof TicketState;

export const initialTicket: TicketState = {
  volume: '0.01',
  leverage: '100',
  takeProfit: '',
  stopLoss: '',
  slippage: '0.5',
};

const ticketSlice = createSlice({
  name: 'ticket',
  initialState: initialTicket,
  reducers: {
    ticketFieldChanged(state, action: PayloadAction<{ field: TicketField; value: string }>) {
      state[action.payload.field] = action.payload.value;
    },
    /** After a fill: clear the one-off TP / SL, keep sizing preferences. */
    ticketReset(state) {
      state.takeProfit = '';
      state.stopLoss = '';
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(isAnyOf(sessionStarted, sessionEnded), () => initialTicket);
  },
});

export const { ticketFieldChanged, ticketReset } = ticketSlice.actions;

/**
 * Switches the traded market. Take profit and stop loss are prices on one
 * market, so they are cleared when the market changes; sizing is kept.
 */
export const selectMarket =
  (symbol: string): ThunkAction<void, TradingState, ThunkExtra, UnknownAction> =>
  (dispatch, getState) => {
    if (getState().market.selectedSymbol === symbol) return;
    dispatch(ticketReset());
    dispatch(symbolSelected(symbol));
  };
export default ticketSlice.reducer;
