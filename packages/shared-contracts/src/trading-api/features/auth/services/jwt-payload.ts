import type { AccessTokenPayload } from '@repo/shared-contracts/runtime-validation';

export type AccessTokenResult =
  | { ok: true; payload: AccessTokenPayload }
  | { ok: false; reason: 'invalid' | 'wrong_type' | 'bad_payload' };
