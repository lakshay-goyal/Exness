import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SessionUser } from '../model';

/** `unknown` until the app has restored (or failed to restore) a stored session. */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

export interface SessionState {
  status: SessionStatus;
  token: string | null;
  user: SessionUser | null;
}

const initialState: SessionState = { status: 'unknown', token: null, user: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    /** A verified session began. User-scoped slices reset on this action. */
    sessionStarted(_state, action: PayloadAction<{ token: string | null; user: SessionUser }>) {
      return { status: 'authenticated', token: action.payload.token, user: action.payload.user };
    },
    /** Logout, expired token or failed restore. User-scoped slices reset on this action. */
    sessionEnded() {
      return { status: 'anonymous', token: null, user: null };
    },
    /** Profile change inside the same session; does not reset trades or balance. */
    sessionUserUpdated(state, action: PayloadAction<SessionUser>) {
      if (state.status === 'authenticated') state.user = action.payload;
    },
  },
});

export const { sessionStarted, sessionEnded, sessionUserUpdated } = sessionSlice.actions;
export default sessionSlice.reducer;
