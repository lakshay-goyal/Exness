import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { ThunkExtra } from '@repo/types/state/gateway';
import type { AccountState } from '@repo/types/state/slices/account';
import type { MarketState } from '@repo/types/state/slices/market';
import type { SessionState } from '@repo/types/state/slices/session';
import type { TicketState } from '@repo/types/state/slices/ticket';
import type { TradesState } from '@repo/types/state/slices/trades';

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
