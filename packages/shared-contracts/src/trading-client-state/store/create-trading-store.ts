import type { Store, ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { TradingThunkDependencies } from '@repo/shared-contracts/trading-client-state/shared/api/trading-api-gateway';
import type { TradingState } from '@repo/shared-contracts/trading-client-state/store/trading-store-contracts';

export type TradingStore<S extends TradingState = TradingState> = Store<S> & {
  dispatch: ThunkDispatch<S, TradingThunkDependencies, UnknownAction>;
};
