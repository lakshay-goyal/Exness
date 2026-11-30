'use client';

import type { Pt } from '@repo/shared-contracts/web-trading-client/components/landing/MarketsSection';
import type { ReactElement } from 'react';
import { useMemo } from 'react';

/** Monotone cubic interpolation → bezier path (smooth, no overshoot). */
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
    path += ` C${(a.x + d / 3).toFixed(2)},${(a.y + ((t[i] ?? 0) * d) / 3).toFixed(2)} ${(b.x - d / 3).toFixed(2)},${(b.y - ((t[i + 1] ?? 0) * d) / 3).toFixed(2)} ${b.x.toFixed(2)},${b.y.toFixed(2)}`;
  }
  return path;
}

const SPARK_W = 128;

const SPARK_H = 36;

export function Sparkline({
  id,
  series,
  up,
}: {
  id: string;
  series: number[];
  up: boolean;
}): ReactElement {
  const { line, area, end } = useMemo(() => {
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const pts = series.map((v, i) => ({
      x: (i / (series.length - 1)) * SPARK_W,
      y: 3 + (1 - (v - min) / span) * (SPARK_H - 6),
    }));
    const l = monotonePath(pts);
    return {
      line: l,
      area: `${l} L${SPARK_W},${SPARK_H} L0,${SPARK_H} Z`,
      end: pts[pts.length - 1] ?? { x: SPARK_W, y: SPARK_H / 2 },
    };
  }, [series]);
  const color = up ? 'var(--profit)' : 'var(--loss)';
  const gid = `mk-spark-${id}`;

  return (
    <svg
      viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
      className="h-9 w-32 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={end.x} cy={end.y} r="2.2" fill={color} />
      <circle cx={end.x} cy={end.y} r="5" fill={color} opacity="0.18" />
    </svg>
  );
}
