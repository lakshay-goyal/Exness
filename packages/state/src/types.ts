import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { ThunkExtra } from './gateway';
import type { AccountState } from './slices/account';
import type { MarketState } from './slices/market';
import type { SessionState } from './slices/session';
import type { TicketState } from './slices/ticket';
import type { TradesState } from './slices/trades';

/** The shared part of every app's root state. Apps may add their own slices beside it. */
export interface TradingState {
  session: SessionState;
  account: AccountState;
  market: MarketState;
  trades: TradesState;
  ticket: TicketState;
}

export type TradingDispatch = ThunkDispatch<TradingState, ThunkExtra, UnknownAction>;

export interface TradingThunkConfig {
  state: TradingState;
  dispatch: TradingDispatch;
  extra: ThunkExtra;
  rejectValue: string;
}
