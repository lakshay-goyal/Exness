import { beforeEach, describe, expect, mock, test } from 'bun:test';

// Fake node-redis client: XREADGROUP replies are scripted as raw RESP2 values
// (or Errors to throw), the way Redis sends them before any reply transform.
// Like Redis, a read against a group that does not exist fails with NOGROUP.
let readReplies: unknown[] = [];
let groupExists = false;
await mock.module('redis', () => ({
  createClient: () => ({
    isOpen: true,
    on: () => undefined,
    connect: () => Promise.resolve(),
    destroy: () => undefined,
    xGroupCreate: () => {
      groupExists = true;
      return Promise.resolve('OK');
    },
    xAck: () => Promise.resolve(0),
    sendCommand: () => {
      if (!groupExists) {
        return Promise.reject(new Error('NOGROUP No such key or consumer group'));
      }
      const next = readReplies.shift() ?? null;
      return next instanceof Error ? Promise.reject(next) : Promise.resolve(next);
    },
  }),
}));

const { createRedisStreamsClient } = await import('@repo/utils/redis-streams');

const readOptions = {
  stream: 'stream:dbStorage',
  group: 'dbstorage',
  consumer: 'dbstorage-main',
  blockMs: 1,
  count: 10,
};

beforeEach(() => {
  readReplies = [];
  groupExists = false;
});

describe('RedisStreamsClient.readGroup', () => {
  test('returns a trimmed pending entry with null data so it can be acknowledged', async () => {
    readReplies = [
      [
        [
          'stream:dbStorage',
          [
            ['1-0', null],
            ['2-0', ['message', JSON.stringify({ function: 'createUser' })]],
          ],
        ],
      ],
    ];
    const client = createRedisStreamsClient('redis://unused');

    const entries = await client.readGroup({ ...readOptions, pending: true });

    expect(entries).toEqual([
      { id: '1-0', data: null },
      { id: '2-0', data: { function: 'createUser' } },
    ]);
  });

  test('returns no entries when a blocking read times out', async () => {
    readReplies = [null];
    const client = createRedisStreamsClient('redis://unused');

    expect(await client.readGroup(readOptions)).toEqual([]);
  });

  test('recreates a consumer group that Redis lost and reads again', async () => {
    const client = createRedisStreamsClient('redis://unused');
    readReplies = [null];
    await client.readGroup(readOptions); // group created and cached

    groupExists = false; // Redis restarted without persistence
    readReplies = [[['stream:dbStorage', [['3-0', ['message', '{"ok":true}']]]]]];
    const entries = await client.readGroup(readOptions);

    expect(entries).toEqual([{ id: '3-0', data: { ok: true } }]);
  });

  test('propagates read errors other than a missing group', async () => {
    readReplies = [new Error('READONLY You cannot write against a read only replica')];
    const client = createRedisStreamsClient('redis://unused');

    let failure: unknown;
    try {
      await client.readGroup(readOptions);
    } catch (error: unknown) {
      failure = error;
    }

    expect(String(failure)).toContain('READONLY');
  });
});
