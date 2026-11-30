'use client';

/** Deterministic little sparkline so SSR and client markup match. */
export function sparkPath(seed: number, up: boolean, w = 64, h = 22, n = 14): string {
  let s = seed;
  const rand = (): number => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const trend = up ? 1 - i / (n - 1) : i / (n - 1);
    const y = 3 + trend * (h - 8) + (rand() - 0.5) * 7;
    pts.push(`${((i / (n - 1)) * w).toFixed(1)},${Math.max(1, Math.min(h - 1, y)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}
