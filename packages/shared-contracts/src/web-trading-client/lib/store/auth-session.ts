import type { TradingThunkDependencies } from '@repo/shared-contracts/trading-client-state/shared/api/trading-api-gateway';
import type { SessionUser } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';
import type { VerifyResult } from '@repo/shared-contracts/web-trading-client/lib/store/api';
import type {
  AppDispatch,
  RootState,
} from '@repo/shared-contracts/web-trading-client/lib/store/index';

export type SessionCheck = { status: 'valid'; user: SessionUser } | { status: 'invalid' | 'error' };

export interface VerifyDeps {
  verify?: (token: string) => Promise<VerifyResult>;
  ensureUser?: (token: string) => Promise<void>;
  wait?: (ms: number) => Promise<void>;
  maxAttempts?: number;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface AuthThunkConfig {
  state: RootState;
  dispatch: AppDispatch;
  extra: TradingThunkDependencies;
}
