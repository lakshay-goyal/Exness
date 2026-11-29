/**
 * Structural sharing for polled lists: rows whose fields did not change keep
 * their previous object reference, and the whole array is reused when nothing
 * changed. Memoized rows and selectors therefore skip work on every poll that
 * returns the same data.
 */
const shallowEqual = <T extends { id: string }>(a: T, b: T): boolean => {
  if (a === b) return true;
  const keys = Object.keys(a) as (keyof T)[];
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => Object.is(a[key], b[key]));
};

/** Merges a polled list by id while preserving unchanged row references; reuses the previous array when its values and order match. */
export const reconcilePolledEntitiesById = <T extends { id: string }>(
  prev: T[],
  next: T[],
): T[] => {
  const prevById = new Map(prev.map((item) => [item.id, item]));
  let changed = prev.length !== next.length;
  const merged = next.map((item, index) => {
    const old = prevById.get(item.id);
    const kept = old !== undefined && shallowEqual(old, item) ? old : item;
    if (kept !== prev[index]) changed = true;
    return kept;
  });
  return changed ? merged : prev;
};
