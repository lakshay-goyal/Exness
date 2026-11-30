import type {
  Mat,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';

import { vdot, vnorm } from './vector';

const LIGHT = vnorm([-0.5, 0.25, 0.85]);

export const VIEW = vnorm([1, 1, 1]);

const HALF = vnorm([LIGHT[0] + VIEW[0], LIGHT[1] + VIEW[1], LIGHT[2] + VIEW[2]]);

export const GRAPHITE: Mat = { c: [70, 70, 81], ks: 0.1, shin: 16 };

export const METAL: Mat = { c: [120, 120, 134], amb: 0.24, kd: 0.68, ks: 0.6, shin: 26 };

export const CHROME: Mat = { c: [176, 176, 188], amb: 0.2, kd: 0.6, ks: 0.95, shin: 40 };

export const EMERALD_CLOTH: Mat = { c: [44, 196, 140], amb: 0.34, kd: 0.72, ks: 0.22, shin: 12 };

/** Colour of a facet with outward normal `n`. `k` scales the diffuse part (AO, reeding…). */
export function shade(n: V3, m: Mat, k = 1): string {
  const amb = m.amb ?? 0.3;
  const kd = m.kd ?? 0.72;
  const ks = m.ks ?? 0.15;
  const shin = m.shin ?? 18;
  const diff = Math.max(0, (vdot(n, LIGHT) + 0.25) / 1.25);
  const spec = ks * Math.max(0, vdot(n, HALF)) ** shin;
  const fres = (1 - Math.abs(vdot(n, VIEW))) ** 4 * 0.1;
  const ch = (c: number): number =>
    Math.round(Math.min(255, c * (amb + kd * diff) * k + 255 * (spec + fres) * k));
  return `rgb(${ch(m.c[0])},${ch(m.c[1])},${ch(m.c[2])})`;
}
