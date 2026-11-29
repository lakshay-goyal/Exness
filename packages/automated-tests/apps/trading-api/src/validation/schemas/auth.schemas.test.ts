import {
  AccessTokenPayloadSchema,
  LoginLinkTokenPayloadSchema,
  LoginSchema,
  RefreshTokenPayloadSchema,
  SetMobilePinSchema,
} from '@repo/runtime-validation/schemas/auth.schemas';
import { describe, expect, test } from 'bun:test';

const claims = { userId: 'u1', email: 'a@b.co', exp: 2_000_000_000 };

describe('request schemas', () => {
  test('LoginSchema requires a valid email', () => {
    expect(LoginSchema.safeParse({ email: 'a@b.co' }).success).toBe(true);
    expect(LoginSchema.safeParse({ email: 'nope' }).success).toBe(false);
    expect(LoginSchema.safeParse({}).success).toBe(false);
  });

  test.each(['123', '1234567', '12a4', 1234])('SetMobilePinSchema rejects %p', (pin) => {
    expect(SetMobilePinSchema.safeParse({ pin }).success).toBe(false);
  });
});

describe('token payload schemas', () => {
  test('each schema accepts only its own token type', () => {
    expect(AccessTokenPayloadSchema.safeParse({ ...claims, type: 'access' }).success).toBe(true);
    expect(RefreshTokenPayloadSchema.safeParse({ ...claims, type: 'refresh' }).success).toBe(true);
    expect(LoginLinkTokenPayloadSchema.safeParse({ ...claims, type: 'login_link' }).success).toBe(
      true,
    );

    expect(AccessTokenPayloadSchema.safeParse({ ...claims, type: 'refresh' }).success).toBe(false);
    expect(AccessTokenPayloadSchema.safeParse({ ...claims, type: 'login_link' }).success).toBe(
      false,
    );
    expect(RefreshTokenPayloadSchema.safeParse({ ...claims, type: 'access' }).success).toBe(false);
    expect(LoginLinkTokenPayloadSchema.safeParse({ ...claims, type: 'access' }).success).toBe(
      false,
    );
  });

  test('rejects the old untyped login token and tokens without an expiry', () => {
    expect(AccessTokenPayloadSchema.safeParse({ userId: 'u1', email: 'a@b.co' }).success).toBe(
      false,
    );
    const { exp: _exp, ...noExp } = claims;
    expect(AccessTokenPayloadSchema.safeParse({ ...noExp, type: 'access' }).success).toBe(false);
    expect(LoginLinkTokenPayloadSchema.safeParse({ ...noExp, type: 'login_link' }).success).toBe(
      false,
    );
  });

  test('rejects missing or mistyped claims', () => {
    expect(
      AccessTokenPayloadSchema.safeParse({ ...claims, type: 'access', userId: 7 }).success,
    ).toBe(false);
    expect(
      AccessTokenPayloadSchema.safeParse({ ...claims, type: 'access', firstName: 5 }).success,
    ).toBe(false);
  });
});
