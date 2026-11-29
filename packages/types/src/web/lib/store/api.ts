export interface Envelope<T> {
  success?: boolean;
  data?: T;
  message?: unknown;
}

export type VerifyResult =
  | { status: 'valid'; userId?: string }
  | { status: 'invalid' }
  | { status: 'not-ready' }
  | { status: 'error' };
