import type {
  Face,
  Mat,
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';

import { shade, VIEW } from './materials';
import { depthOf, vdot } from './vector';

/**
 * Surface of revolution around a vertical axis. `profile` is a list of
 * (radius, z) points running outward along the bottom, up the side and
 * back inward over the top (counter-clockwise in the r/z plane).
 */
export function lathe({
  at,
  profile,
  seg = 40,
  mat,
  reed,
  twoSided = false,
}: {
  at: V3;
  profile: readonly P2[];
  seg?: number;
  mat: Mat;
  reed?: { segs: readonly number[]; k: number };
  twoSided?: boolean;
}): Face[] {
  const faces: Face[] = [];
  const p = (r: number, a: number, z: number): V3 => [
    at[0] + r * Math.cos(a),
    at[1] + r * Math.sin(a),
    at[2] + z,
  ];
  for (let j = 0; j < profile.length - 1; j++) {
    const [ra, za] = profile[j] ?? [0, 0];
    const [rb, zb] = profile[j + 1] ?? [0, 0];
    const dr = rb - ra;
    const dz = zb - za;
    const l = Math.hypot(dr, dz);
    if (l < 1e-6 || (ra < 1e-6 && rb < 1e-6)) continue;
    const nr = dz / l;
    const nz = -dr / l;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2;
      const a1 = ((i + 1) / seg) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      let nw: V3 = [nr * Math.cos(am), nr * Math.sin(am), nz];
      let k = 1;
      if (vdot(nw, VIEW) <= 0) {
        if (!twoSided) continue;
        nw = [-nw[0], -nw[1], -nw[2]];
        k = 0.78;
      }
      if (reed?.segs.includes(j) && i % 2) k *= 1 - reed.k;
      const quad = [p(ra, a0, za), p(ra, a1, za), p(rb, a1, zb), p(rb, a0, zb)];
      faces.push({ p: quad, fill: shade(nw, mat, k), d: depthOf(quad) });
    }
  }
  return faces;
}
