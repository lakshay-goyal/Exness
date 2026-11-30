import type { P2 } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';

/** Rounded rectangle outline, origin at its top-left. */
export function roundRect(w: number, h: number, r: number, seg = 5): P2[] {
  const out: P2[] = [];
  const corners: [number, number, number][] = [
    [w - r, r, -90],
    [w - r, h - r, 0],
    [r, h - r, 90],
    [r, r, 180],
  ];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = ((a0 + (90 * i) / seg) * Math.PI) / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return out;
}

export function circle(r: number, seg = 48, cx = 0, cy = 0): P2[] {
  return Array.from({ length: seg }, (_, i): P2 => {
    const a = (i / seg) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}
