/**
 * Structural sharing for polled lists: rows whose fields did not change keep
 * their previous object reference, and the whole array is reused when nothing
 * changed. Memoized rows and selectors therefore skip work on every poll that
 * returns the same data, so the tables do not repaint.
 */
const shallowEqual = (a: Record<string, unknown>, b: Record<string, unknown>): boolean => {
  if (a === b) return true;
  const aKeys = Object.keys(a);
  if (aKeys.length !== Object.keys(b).length) return false;
  return aKeys.every((key) => Object.is(a[key], b[key]));
};

export function reconcileById<T extends { id: string }>(prev: T[], next: T[]): T[] {
  const prevById = new Map(prev.map((item) => [item.id, item]));
  let changed = prev.length !== next.length;
  const merged = next.map((item, index) => {
    const old = prevById.get(item.id);
    const kept = old && shallowEqual(old, item) ? old : item;
    if (kept !== prev[index]) changed = true;
    return kept;
  });
  return changed ? merged : prev;
}
