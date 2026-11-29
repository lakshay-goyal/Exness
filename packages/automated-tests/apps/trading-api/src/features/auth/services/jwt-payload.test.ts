import { RefreshTokenPayloadSchema } from '@repo/runtime-validation/schemas/auth.schemas';
import { describe, expect, test } from 'bun:test';
import jwt from 'jsonwebtoken';

import {
  decodeAccessToken,
  verifyJwtPayload,
  verifyLoginLinkTokenPayload,
} from '../../../../../../../../apps/trading-api/src/features/auth/services/jwt-payload.js';

const SECRET = 'test-secret';
const user = { userId: 'u1', email: 'a@b.co' };
const sign = (
  payload: Record<string, unknown>,
  options: jwt.SignOptions = { expiresIn: '1h' },
  secret = SECRET,
) => jwt.sign(payload, secret, options);

describe('decodeAccessToken', () => {
  test('returns the validated payload of an expiring access token', () => {
    const result = decodeAccessToken(sign({ ...user, type: 'access' }), SECRET);
    expect(result).toMatchObject({ ok: true, payload: user });
  });

  test.each(['refresh', 'login_link'])('flags a %s token as wrong_type', (type) => {
    expect(decodeAccessToken(sign({ ...user, type }), SECRET)).toEqual({
      ok: false,
      reason: 'wrong_type',
    });
  });

  test('treats the old never-expiring login token as invalid', () => {
    const legacy = jwt.sign(user, SECRET);
    expect(decodeAccessToken(legacy, SECRET)).toEqual({ ok: false, reason: 'invalid' });
  });

  test('treats an expired token as invalid', () => {
    const expired = sign({ ...user, type: 'access' }, { expiresIn: -10 });
    expect(decodeAccessToken(expired, SECRET)).toEqual({ ok: false, reason: 'invalid' });
  });

  test('flags a signed token with bad claims as bad_payload', () => {
    expect(decodeAccessToken(sign({ userId: 'u1', type: 'access' }), SECRET)).toEqual({
      ok: false,
      reason: 'bad_payload',
    });
  });

  test('flags bad signatures and garbage as invalid', () => {
    const forged = sign({ ...user, type: 'access' }, { expiresIn: '1h' }, 'other');
    expect(decodeAccessToken(forged, SECRET)).toEqual({ ok: false, reason: 'invalid' });
    expect(decodeAccessToken('not-a-jwt', SECRET)).toEqual({ ok: false, reason: 'invalid' });
  });
});

describe('verifyLoginLinkTokenPayload', () => {
  test('accepts a fresh login-link token', () => {
    expect(
      verifyLoginLinkTokenPayload(sign({ ...user, type: 'login_link' }), SECRET),
    ).toMatchObject(user);
  });

  test('rejects access, refresh, legacy and expired tokens', () => {
    expect(verifyLoginLinkTokenPayload(sign({ ...user, type: 'access' }), SECRET)).toBeNull();
    expect(verifyLoginLinkTokenPayload(sign({ ...user, type: 'refresh' }), SECRET)).toBeNull();
    expect(verifyLoginLinkTokenPayload(jwt.sign(user, SECRET), SECRET)).toBeNull();
    expect(
      verifyLoginLinkTokenPayload(
        sign({ ...user, type: 'login_link' }, { expiresIn: -10 }),
        SECRET,
      ),
    ).toBeNull();
  });
});

describe('verifyJwtPayload', () => {
  test('returns null when the schema rejects the claims', () => {
    const token = sign({ ...user, type: 'access' });
    expect(verifyJwtPayload(token, RefreshTokenPayloadSchema, SECRET)).toBeNull();
  });
});
