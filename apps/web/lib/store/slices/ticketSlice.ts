import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CryptoAsset } from '@/components/dashboard/types';
import { sessionReset } from '../actions';
import type { CreateOrderBody } from '../api';

/** Raw order-ticket inputs, kept as strings exactly as typed. */
export type TicketState = {
  volume: string;
  leverage: string;
  takeProfit: string;
  stopLoss: string;
  slippage: string;
};

const initialState: TicketState = {
  volume: '0.01',
  leverage: '100',
  takeProfit: '',
  stopLoss: '',
  slippage: '0.5',
};

const ticketSlice = createSlice({
  name: 'ticket',
  initialState,
  reducers: {
    ticketFieldChanged(state, action: PayloadAction<{ field: keyof TicketState; value: string }>) {
      state[action.payload.field] = action.payload.value;
    },
    /** After a fill: clear the one-off TP / SL, keep sizing preferences. */
    ticketReset(state) {
      state.takeProfit = '';
      state.stopLoss = '';
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionReset, () => initialState);
  },
});

export const { ticketFieldChanged, ticketReset } = ticketSlice.actions;
export default ticketSlice.reducer;

export const parseDraftPrice = (value: string): number | undefined => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

type ValidationResult = { ok: true; body: CreateOrderBody } | { ok: false; error: string };

export function validateTicket(
  ticket: TicketState,
  asset: CryptoAsset | undefined,
  side: 'buy' | 'sell',
): ValidationResult {
  if (!asset) return { ok: false, error: 'Select a market first.' };

  const fail = (error: string): ValidationResult => ({ ok: false, error });
  const volume = Number.parseFloat(ticket.volume) || 0;
  const leverage = Number.parseInt(ticket.leverage, 10);
  const takeProfit = ticket.takeProfit ? Number.parseFloat(ticket.takeProfit) : undefined;
  const stopLoss = ticket.stopLoss ? Number.parseFloat(ticket.stopLoss) : undefined;
  const slippage = ticket.slippage ? Number.parseFloat(ticket.slippage) : undefined;
  const entryPrice = side === 'buy' ? asset.ask : asset.bid;

  if (
    !Number.isFinite(asset.bid) ||
    !Number.isFinite(asset.ask) ||
    asset.bid <= 0 ||
    asset.ask <= 0
  ) {
    return fail('Live bid and ask prices are not available yet. Please wait for market data.');
  }
  if (!Number.isFinite(volume) || volume <= 0) return fail('Volume must be greater than 0.');
  if (!Number.isInteger(leverage) || leverage <= 0) {
    return fail('Leverage must be a positive whole number.');
  }
  if (slippage !== undefined && (!Number.isFinite(slippage) || slippage < 0)) {
    return fail('Slippage must be zero or a positive number.');
  }
  if (
    (takeProfit !== undefined && (!Number.isFinite(takeProfit) || takeProfit <= 0)) ||
    (stopLoss !== undefined && (!Number.isFinite(stopLoss) || stopLoss <= 0))
  ) {
    return fail('Take profit and stop loss must be positive numbers.');
  }
  if (
    takeProfit !== undefined &&
    (side === 'buy' ? takeProfit <= entryPrice : takeProfit >= entryPrice)
  ) {
    return fail(
      side === 'buy'
        ? 'For buy orders, take profit must be above the buy price.'
        : 'For sell orders, take profit must be below the sell price.',
    );
  }
  if (
    stopLoss !== undefined &&
    (side === 'buy' ? stopLoss >= entryPrice : stopLoss <= entryPrice)
  ) {
    return fail(
      side === 'buy'
        ? 'For buy orders, stop loss must be below the buy price.'
        : 'For sell orders, stop loss must be above the sell price.',
    );
  }

  return {
    ok: true,
    body: {
      symbol: asset.symbol,
      type: side,
      quantity: volume,
      leverage,
      bid: asset.bid,
      ask: asset.ask,
      slippage,
      takeProfit,
      stopLoss,
    },
  };
}
