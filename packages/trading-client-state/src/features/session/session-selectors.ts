import type { SessionUser } from '../../shared/models/trading-view-models';
import type { TradingState } from '../../store/trading-store-contracts';

export const selectSessionUser = (state: TradingState): SessionUser | null => state.session.user;

export const selectSessionToken = (state: TradingState): string | null => state.session.token;

export const selectIsAuthenticated = (state: TradingState): boolean =>
  state.session.status === 'authenticated';

/** True until a stored session has been restored or rejected. */
export const selectSessionPending = (state: TradingState): boolean =>
  state.session.status === 'unknown';
