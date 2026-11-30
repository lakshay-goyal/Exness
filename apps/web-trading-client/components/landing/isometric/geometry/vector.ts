import type { V3 } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';

import { COS30, iso, type Vec2 } from '../isometric';

export const vnorm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

export const vdot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export const vcross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export const vsub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** a + b·s + c·t + e·q (all vectors) */
export const comb = (
  a: V3,
  b: V3,
  s: number,
  c: V3 = [0, 0, 0],
  t = 0,
  e: V3 = [0, 0, 0],
  q = 0,
): V3 => [
  a[0] + b[0] * s + c[0] * t + e[0] * q,
  a[1] + b[1] * s + c[1] * t + e[1] * q,
  a[2] + b[2] * s + c[2] * t + e[2] * q,
];

export const r2 = (n: number): number => Math.round(n * 100) / 100;

export const depthOf = (p: V3[]): number =>
  p.reduce((s, q) => s + q[0] + q[1] + q[2], 0) / Math.max(1, p.length);

/** Screen-space linear part of the projection. */
const lin = (v: V3): Vec2 => [(v[0] - v[1]) * COS30, (v[0] + v[1]) * 0.5 - v[2]];

/** SVG matrix mapping a flat (u, v) drawing onto an arbitrary plane spanned by e1, e2. */
export function faceMatrix(at: V3, e1: V3, e2: V3): string {
  const [ox, oy] = iso(at[0], at[1], at[2]);
  const a = lin(e1);
  const b = lin(e2);
  return `matrix(${r2(a[0])} ${r2(a[1])} ${r2(b[0])} ${r2(b[1])} ${ox} ${oy})`;
}
