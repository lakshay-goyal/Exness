import { describe, expect, test } from 'bun:test';

import {
  EngineResponseError,
  TradingEngineRpcClient,
} from '../../../../../../../apps/trading-api/src/infrastructure/engine/trading-engine-rpc-client.js';

const clientReturning = (body: unknown) =>
  new TradingEngineRpcClient(() =>
    Promise.resolve(
      new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } }),
    ),
  );

describe('TradingEngineRpcClient response validation', () => {
  test('returns a well-formed engine reply', async () => {
    const { response } = await clientReturning({ function: 'getOpenOrder', message: '[]' }).request(
      { function: 'getOpenOrder', userId: 'u1' },
    );
    expect(response.function).toBe('getOpenOrder');
  });

  test.each([
    ['null', null],
    ['an array', []],
    ['an empty body', undefined],
    ['no function', { message: 'x' }],
    ['numeric function', { function: 42 }],
    ['empty function', { function: '' }],
  ])('throws EngineResponseError for %s', async (_name, body) => {
    const error = await clientReturning(body)
      .request({ function: 'getOpenOrder', userId: 'u1' })
      .then(
        () => null,
        (thrown: unknown) => thrown,
      );
    expect(error).toBeInstanceOf(EngineResponseError);
  });
});
