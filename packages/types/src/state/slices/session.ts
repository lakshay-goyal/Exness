import type { SessionUser } from '@repo/types/state/model';

export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

export interface SessionState {
  status: SessionStatus;
  token: string | null;
  user: SessionUser | null;
}
