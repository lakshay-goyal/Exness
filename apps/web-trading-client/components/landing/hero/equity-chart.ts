import type { Pt } from '@repo/shared-contracts/web-trading-client/components/landing/HeroSection';

/** Monotone cubic (Fritsch–Carlson) → smooth SVG path without overshoot. */
function monotonePath(pts: Pt[]): string {
  const n = pts.length;
  const first = pts[0];
  if (!first || n < 2) return '';
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i] ?? first;
    const b = pts[i + 1] ?? a;
    const d = b.x - a.x || 1;
    dx.push(d);
    m.push((b.y - a.y) / d);
  }
  const t: number[] = [m[0] ?? 0];
  for (let i = 1; i < n - 1; i++) {
    const m0 = m[i - 1] ?? 0;
    const m1 = m[i] ?? 0;
    const d0 = dx[i - 1] ?? 1;
    const d1 = dx[i] ?? 1;
    t.push(m0 * m1 <= 0 ? 0 : (3 * (d0 + d1)) / ((2 * d1 + d0) / m0 + (d1 + 2 * d0) / m1));
  }
  t.push(m[n - 2] ?? 0);
  let path = `M${first.x.toFixed(2)},${first.y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i] ?? first;
    const b = pts[i + 1] ?? a;
    const d = dx[i] ?? 1;
    const c1x = a.x + d / 3;
    const c1y = a.y + ((t[i] ?? 0) * d) / 3;
    const c2x = b.x - d / 3;
    const c2y = b.y - ((t[i + 1] ?? 0) * d) / 3;
    path += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${b.x.toFixed(2)},${b.y.toFixed(2)}`;
  }
  return path;
}

const EQUITY = [
  92.4, 93.1, 92.6, 94.2, 95.8, 95.1, 96.9, 96.2, 97.8, 99.4, 98.7, 100.9, 102.6, 101.8, 104.1,
  106.3, 105.4, 108.2, 110.6, 109.7, 112.4, 115.1, 114.2, 117.6, 120.3, 119.4, 122.8, 125.6,
];

export const CHART_W = 640;

export const CHART_H = 220;

export const TOOLTIP_INDEX = 20;

export function buildChart(): { line: string; area: string; points: Pt[] } {
  const min = Math.min(...EQUITY) - 3;
  const max = Math.max(...EQUITY) + 3;
  const points = EQUITY.map((v, i) => ({
    x: (i / (EQUITY.length - 1)) * CHART_W,
    y: CHART_H - ((v - min) / (max - min)) * CHART_H,
  }));
  const line = monotonePath(points);
  const area = `${line} L${CHART_W},${CHART_H} L0,${CHART_H} Z`;
  return { line, area, points };
}
