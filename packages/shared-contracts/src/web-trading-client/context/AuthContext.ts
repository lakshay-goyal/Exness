import type { SessionUser } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export interface AuthState {
  isAuthenticated: boolean;
  /** True until the stored session has been restored or rejected. */
  loading: boolean;
  token: string | null;
  user: SessionUser | null;
  logout: () => void;
}
