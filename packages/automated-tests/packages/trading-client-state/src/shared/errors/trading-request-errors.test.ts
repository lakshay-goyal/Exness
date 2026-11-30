import { describe, expect, test } from 'bun:test';

import {
  describeError,
  isCanceledError,
} from '../../../../../../trading-client-state/src/shared/errors/trading-request-errors';

describe('describeError', () => {
  test('prefers the backend body message', () => {
    expect(describeError({ response: { data: { message: 'Insufficient balance' } } }, 'x')).toBe(
      'Insufficient balance',
    );
    expect(describeError({ response: { data: { error: 'Bad symbol' } } }, 'x')).toBe('Bad symbol');
  });

  test('uses an Error message, but not axios transport wording', () => {
    expect(describeError(new Error('No active access token'), 'x')).toBe('No active access token');
    expect(
      describeError(
        { isAxiosError: true, message: 'Request failed with status code 500' },
        'fallback',
      ),
    ).toBe('fallback');
    expect(describeError(null, 'fallback')).toBe('fallback');
  });
});

test('isCanceledError recognises thunk, fetch and axios aborts', () => {
  expect(isCanceledError({ name: 'AbortError' })).toBe(true);
  expect(isCanceledError({ name: 'CanceledError' })).toBe(true);
  expect(isCanceledError({ code: 'ERR_CANCELED' })).toBe(true);
  expect(isCanceledError(new Error('boom'))).toBe(false);
  expect(isCanceledError(undefined)).toBe(false);
});
