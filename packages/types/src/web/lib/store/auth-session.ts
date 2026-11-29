import type { ThunkExtra } from '@repo/types/state/gateway';
import type { SessionUser } from '@repo/types/state/model';
import type { VerifyResult } from '@repo/types/web/lib/store/api';
import type { AppDispatch, RootState } from '@repo/types/web/lib/store/index';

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
  extra: ThunkExtra;
}
