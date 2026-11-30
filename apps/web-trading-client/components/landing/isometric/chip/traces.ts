import { type Vec2, type Vec3 } from '../isometric';
import { BOARD, BOARD_H, LEAD_LEN, PINS, PKG } from './dimensions';

/* ------------------------------ traces ------------------------------ */

function traces(): Vec3[][] {
  const z = BOARD_H;
  const out: Vec3[][] = [];
  const edge = PKG + LEAD_LEN;
  const lim = BOARD - 7;
  PINS.forEach((p, i) => {
    const run = 5 + ((i * 7) % 11);
    const s = i < 3 ? -1 : i > 3 ? 1 : 0;
    const k = Math.abs(i - 3) * 5;
    // front-left side (+y)
    out.push([
      [p, edge, z],
      [p, edge + run, z],
      [p + s * k, edge + run + k, z],
      [p + s * k, lim, z],
    ]);
    // front-right side (+x)
    out.push([
      [edge, p, z],
      [edge + run + 2, p, z],
      [edge + run + 2 + k, p + s * k, z],
      [lim, p + s * k, z],
    ]);
    // back sides: short stubs to vias
    out.push([
      [p, -edge, z],
      [p, -edge - 6 - ((i * 5) % 9), z],
    ]);
    out.push([
      [-edge, p, z],
      [-edge - 6 - ((i * 3) % 10), p, z],
    ]);
  });
  return out.map((t) =>
    t.map(
      ([x, y, zz]): Vec3 => [
        Math.max(-lim, Math.min(lim, x)),
        Math.max(-lim, Math.min(lim, y)),
        zz,
      ],
    ),
  );
}

export const TRACES = traces();

export const LIT = TRACES.filter((_, i) => i % 4 !== 2 && i % 4 !== 3).filter(
  (_, i) => i % 3 !== 1,
);

/* --------------------------- small parts --------------------------- */

export const line = (a: Vec2, b: Vec2): { x1: number; y1: number; x2: number; y2: number } => ({
  x1: a[0],
  y1: a[1],
  x2: b[0],
  y2: b[1],
});
