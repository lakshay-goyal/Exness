import type {
  Extruded,
  Face,
  Mat,
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';

import { iso } from '../isometric';
import { shade, VIEW } from './materials';
import { comb, depthOf, vdot, vnorm } from './vector';

/**
 * Extrude a flat outline (drawn in the plane at + u·e1 + v·e2) by `len`
 * along `dir`. Returns the visible side facets, the visible cap polygon and
 * the cap's near (bevel) / far (rim) edges as path strings.
 */
export function extrude({
  outline,
  at,
  e1,
  e2,
  dir,
  len,
  mat,
  reed = 0,
}: {
  outline: readonly P2[];
  at: V3;
  e1: V3;
  e2: V3;
  dir: V3;
  len: number;
  mat: Mat;
  /** Darken every other side facet (milled coin edge). */
  reed?: number;
}): Extruded {
  const n = outline.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = outline[i] ?? [0, 0];
    const b = outline[(i + 1) % n] ?? [0, 0];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sgn = area >= 0 ? 1 : -1;
  const P = (q: P2, t: number): V3 => comb(at, e1, q[0], e2, q[1], dir, t);
  const capT = vdot(dir, VIEW) > 0 ? len : 0;
  const sides: Face[] = [];
  const near: string[] = [];
  const far: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = outline[i] ?? [0, 0];
    const b = outline[(i + 1) % n] ?? [0, 0];
    const du = b[0] - a[0];
    const dv = b[1] - a[1];
    const l = Math.hypot(du, dv) || 1;
    const nu = (sgn * dv) / l;
    const nv = (-sgn * du) / l;
    const nw = vnorm(comb([0, 0, 0], e1, nu, e2, nv));
    const pa = iso(...P(a, capT));
    const pb = iso(...P(b, capT));
    const seg = `M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}`;
    if (vdot(nw, VIEW) > 0.0005) {
      const quad = [P(a, 0), P(b, 0), P(b, len), P(a, len)];
      const k = reed && i % 2 ? 1 - reed : 1;
      sides.push({ p: quad, fill: shade(nw, mat, k), d: depthOf(quad) });
      near.push(seg);
    } else {
      far.push(seg);
    }
  }
  return { sides, cap: outline.map((q) => P(q, capT)), near: near.join(''), far: far.join('') };
}
