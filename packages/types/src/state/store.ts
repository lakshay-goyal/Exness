import type { Store, ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import type { ThunkExtra } from '@repo/types/state/gateway';
import type { TradingState } from '@repo/types/state/types';

export type TradingStore<S extends TradingState = TradingState> = Store<S> & {
  dispatch: ThunkDispatch<S, ThunkExtra, UnknownAction>;
};
