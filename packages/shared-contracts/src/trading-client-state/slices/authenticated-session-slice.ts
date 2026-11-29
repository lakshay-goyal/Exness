import type { SessionUser } from '@repo/shared-contracts/trading-client-state/trading-view-models';

export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

export interface SessionState {
  status: SessionStatus;
  token: string | null;
  user: SessionUser | null;
}
