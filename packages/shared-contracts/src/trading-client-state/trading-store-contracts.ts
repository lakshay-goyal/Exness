import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { AccountState } from '@repo/shared-contracts/trading-client-state/slices/account-balance-slice';
import type { SessionState } from '@repo/shared-contracts/trading-client-state/slices/authenticated-session-slice';
import type { MarketState } from '@repo/shared-contracts/trading-client-state/slices/market-quotes-slice';
import type { TicketState } from '@repo/shared-contracts/trading-client-state/slices/order-ticket-draft-slice';
import type { TradesState } from '@repo/shared-contracts/trading-client-state/slices/trade-orders-slice';
import type { TradingThunkDependencies } from '@repo/shared-contracts/trading-client-state/trading-api-gateway';

export interface TradingState {
  session: SessionState;
  account: AccountState;
  market: MarketState;
  trades: TradesState;
  ticket: TicketState;
}

export type TradingDispatch = ThunkDispatch<TradingState, TradingThunkDependencies, UnknownAction>;

export interface TradingThunkConfig {
  state: TradingState;
  dispatch: TradingDispatch;
  extra: TradingThunkDependencies;
  rejectValue: string;
}
