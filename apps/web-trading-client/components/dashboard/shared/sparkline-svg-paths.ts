import type { Point } from '@repo/shared-contracts/web-trading-client/components/dashboard/shared/sparkline-svg-paths';

/**
 * Monotone cubic interpolation (Fritsch–Carlson) expressed as SVG cubic
 * bezier segments. Produces a very smooth curve that never overshoots the
 * data (no fake peaks/dips between samples), like d3.curveMonotoneX.
 */
export function monotonePath(points: Point[]): string {
  const n = points.length;
  const pt = (i: number): Point => points[i] ?? { x: 0, y: 0 };
  const at = (arr: number[], i: number): number => arr[i] ?? 0;
  if (n === 0) return '';
  const first = pt(0);
  if (n === 1) return `M${first.x},${first.y}`;
  if (n === 2) {
    const second = pt(1);
    return `M${first.x},${first.y}L${second.x},${second.y}`;
  }

  const dx: number[] = [];
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = pt(i);
    const b = pt(i + 1);
    const h = b.x - a.x;
    dx.push(h);
    slopes.push(h === 0 ? 0 : (b.y - a.y) / h);
  }

  const tangents: number[] = new Array<number>(n).fill(0);
  tangents[0] = at(slopes, 0);
  tangents[n - 1] = at(slopes, n - 2);
  for (let i = 1; i < n - 1; i++) {
    const s0 = at(slopes, i - 1);
    const s1 = at(slopes, i);
    if (s0 * s1 <= 0) {
      tangents[i] = 0;
    } else {
      const h0 = at(dx, i - 1);
      const h1 = at(dx, i);
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      tangents[i] = (w1 + w2) / (w1 / s0 + w2 / s1);
    }
  }

  let d = `M${first.x},${first.y}`;
  for (let i = 0; i < n - 1; i++) {
    const a = pt(i);
    const b = pt(i + 1);
    const h = at(dx, i) / 3;
    const c1x = a.x + h;
    const c1y = a.y + at(tangents, i) * h;
    const c2x = b.x - h;
    const c2y = b.y - at(tangents, i + 1) * h;
    d += `C${c1x},${c1y},${c2x},${c2y},${b.x},${b.y}`;
  }
  return d;
}

/** Closed area under a smooth line down to `baseline` (y in px). */
function monotoneAreaPath(points: Point[], baseline: number): string {
  const first = points[0];
  const last = points[points.length - 1];
  if (points.length < 2 || !first || !last) return '';
  const line = monotonePath(points);
  return `${line}L${last.x},${baseline}L${first.x},${baseline}Z`;
}

/** Map a series of values into a smooth sparkline path within w×h. */
export function sparklinePaths(
  values: number[],
  width: number,
  height: number,
  padY = 4,
): { line: string; area: string; last: Point | null } {
  if (values.length < 2) return { line: '', area: '', last: null };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => ({
    x: (i / (values.length - 1)) * width,
    y: padY + (1 - (v - min) / span) * (height - padY * 2),
  }));
  return {
    line: monotonePath(pts),
    area: monotoneAreaPath(pts, height),
    last: pts[pts.length - 1] ?? null,
  };
}

export type { Point } from '@repo/shared-contracts/web-trading-client/components/dashboard/shared/sparkline-svg-paths';
