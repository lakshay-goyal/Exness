import { config } from '@repo/platform-config';
import {
  AccessTokenPayloadSchema,
  type LoginLinkTokenPayload,
  LoginLinkTokenPayloadSchema,
  type RefreshTokenPayload,
  RefreshTokenPayloadSchema,
} from '@repo/runtime-validation/schemas/auth.schemas';
import type { ZodType } from '@repo/runtime-validation/zod';
import type { AccessTokenResult } from '@repo/shared-contracts/trading-api/features/auth/services/jwt-payload';
import jwt from 'jsonwebtoken';

/**
 * Verifies a JWT signature, then validates its claims with a zod schema.
 * Returns null when the signature, expiry or payload shape is invalid.
 */
export function verifyJwtPayload<T>(
  token: string,
  schema: ZodType<T>,
  secret: string = config.JWT_SECRET,
): T | null {
  let decoded: unknown;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    return null;
  }
  const parsed = schema.safeParse(decoded);
  return parsed.success ? parsed.data : null;
}

/**
 * Like verifyJwtPayload for access tokens, but says why a token was refused so
 * callers can keep their distinct responses (expired vs refresh token vs bad claims).
 */
export function decodeAccessToken(
  token: string,
  secret: string = config.JWT_SECRET,
): AccessTokenResult {
  let decoded: unknown;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  const parsed = AccessTokenPayloadSchema.safeParse(decoded);
  if (parsed.success) {
    return { ok: true, payload: parsed.data };
  }
  const fields = new Set(parsed.error.issues.map((issue) => issue.path[0]));
  // A token without an expiry is treated like an expired one.
  if (fields.has('exp')) return { ok: false, reason: 'invalid' };
  if (fields.has('type')) return { ok: false, reason: 'wrong_type' };
  return { ok: false, reason: 'bad_payload' };
}

export const verifyRefreshTokenPayload = (token: string): RefreshTokenPayload | null =>
  verifyJwtPayload(token, RefreshTokenPayloadSchema);

export const verifyLoginLinkTokenPayload = (
  token: string,
  secret: string = config.JWT_SECRET,
): LoginLinkTokenPayload | null => verifyJwtPayload(token, LoginLinkTokenPayloadSchema, secret);

export type { AccessTokenResult } from '@repo/shared-contracts/trading-api/features/auth/services/jwt-payload';
