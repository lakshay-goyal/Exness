import {
  BearerAuthHeaderSchema,
  EmailSchema,
  TokenSchema,
} from '@repo/runtime-validation/schemas/common.schemas';
import { describe, expect, test } from 'bun:test';

describe('EmailSchema', () => {
  test('trims and accepts a valid email', () => {
    expect(EmailSchema.parse('  user@example.com ')).toBe('user@example.com');
  });

  test.each(['', 'not-an-email', `${'a'.repeat(250)}@x.io`])('rejects %p', (email) => {
    expect(EmailSchema.safeParse(email).success).toBe(false);
  });
});

describe('TokenSchema', () => {
  test('rejects empty and oversized tokens', () => {
    expect(TokenSchema.safeParse('').success).toBe(false);
    expect(TokenSchema.safeParse('t'.repeat(4097)).success).toBe(false);
    expect(TokenSchema.safeParse('t'.repeat(4096)).success).toBe(true);
  });
});

describe('BearerAuthHeaderSchema', () => {
  test('accepts "Bearer <token>" alongside other headers', () => {
    expect(
      BearerAuthHeaderSchema.safeParse({ authorization: 'Bearer abc.def', host: 'x' }).success,
    ).toBe(true);
  });

  test.each([undefined, '', 'Bearer ', 'Basic abc', 'bearer abc', 'Bearer a b'])(
    'rejects authorization=%p',
    (authorization) => {
      expect(BearerAuthHeaderSchema.safeParse({ authorization }).success).toBe(false);
    },
  );
});
