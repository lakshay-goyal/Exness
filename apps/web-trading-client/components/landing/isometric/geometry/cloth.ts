import type {
  Face,
  Mat,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';

import { shade, VIEW } from './materials';
import { comb, depthOf, vcross, vdot, vnorm, vsub } from './vector';

/** Rippled cloth sheet hanging from its left edge (u = 0). Two-sided. */
export function cloth({
  at,
  e1,
  e2,
  nrm,
  w,
  h,
  nu = 18,
  nv = 6,
  amp = 4,
  waves = 1.4,
  phase = 0,
  droop = 0,
  mat,
}: {
  at: V3;
  e1: V3;
  e2: V3;
  nrm: V3;
  w: number;
  h: number;
  nu?: number;
  nv?: number;
  amp?: number;
  waves?: number;
  phase?: number;
  droop?: number;
  mat: Mat;
}): Face[] {
  const P = (i: number, j: number): V3 => {
    const uu = (i / nu) * w;
    const vv = (j / nv) * h;
    const f = (uu / w) ** 0.75;
    const disp = amp * f * Math.sin(Math.PI * 2 * waves * (uu / w) + phase + (vv / h) * 0.7);
    const sag = droop * (uu / w) ** 2;
    return comb(at, e1, uu, e2, vv + sag, nrm, disp);
  };
  const faces: Face[] = [];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = P(i, j);
      const b = P(i + 1, j);
      const c = P(i + 1, j + 1);
      const d = P(i, j + 1);
      let n = vnorm(vcross(vsub(b, a), vsub(d, a)));
      let k = 1;
      if (vdot(n, VIEW) < 0) {
        n = [-n[0], -n[1], -n[2]];
        k = 0.8;
      }
      const quad = [a, b, c, d];
      faces.push({ p: quad, fill: shade(n, mat, k), d: depthOf(quad) });
    }
  }
  return faces;
}
