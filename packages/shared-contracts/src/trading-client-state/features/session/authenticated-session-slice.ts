import type { SessionUser } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

export interface SessionState {
  status: SessionStatus;
  token: string | null;
  user: SessionUser | null;
}
