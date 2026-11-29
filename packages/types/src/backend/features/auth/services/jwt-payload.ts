import type { AccessTokenPayload } from '@repo/types/validation';

export type AccessTokenResult =
  | { ok: true; payload: AccessTokenPayload }
  | { ok: false; reason: 'invalid' | 'wrong_type' | 'bad_payload' };
