import { expect, test } from 'bun:test';

import { reconcilePolledEntitiesById } from '../../../../../../trading-client-state/src/shared/state/reconcile-polled-entities';

test('reuses the previous array when nothing changed', () => {
  const prev = [
    { id: 'a', v: 1 },
    { id: 'b', v: 2 },
  ];
  expect(
    reconcilePolledEntitiesById(prev, [
      { id: 'a', v: 1 },
      { id: 'b', v: 2 },
    ]),
  ).toBe(prev);
});

test('keeps unchanged rows and replaces changed ones', () => {
  const prev = [
    { id: 'a', v: 1 },
    { id: 'b', v: 2 },
  ];
  const next = reconcilePolledEntitiesById(prev, [
    { id: 'a', v: 1 },
    { id: 'b', v: 3 },
  ]);
  expect(next).not.toBe(prev);
  expect(next[0]).toBe(prev[0]);
  expect(next[1]).toEqual({ id: 'b', v: 3 });
});

test('detects removals and reordering', () => {
  const prev = [
    { id: 'a', v: 1 },
    { id: 'b', v: 2 },
  ];
  expect(reconcilePolledEntitiesById(prev, [{ id: 'a', v: 1 }])).toHaveLength(1);
  const swapped = reconcilePolledEntitiesById(prev, [
    { id: 'b', v: 2 },
    { id: 'a', v: 1 },
  ]);
  expect(swapped).not.toBe(prev);
  expect(swapped[0]).toBe(prev[1]);
});
