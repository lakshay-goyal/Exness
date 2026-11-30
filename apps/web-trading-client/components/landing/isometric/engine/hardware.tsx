import { type ReactElement, type ReactNode } from 'react';

import { type CSSVars } from '../IsoKit';
import { COS30, pathOf, planeMatrix, type Vec3 } from '../isometric';

export const AMBER = '#f0b90b';

/** World floor point that projects to a given screen offset (inverse of `iso` at z = 0). */
export function onFloor(sx: number, sy: number): [number, number] {
  const a = sx / COS30;
  return [(a + 2 * sy) / 2, (2 * sy - a) / 2];
}

/** Draw a flat 2D sketch onto one face of a box (see `planeMatrix`). */
export function Face({
  plane,
  at,
  children,
}: {
  plane: 'top' | 'left' | 'right';
  at: Vec3;
  children: ReactNode;
}): ReactElement {
  return <g transform={planeMatrix(plane, at)}>{children}</g>;
}

/** Engraved panel seam: dark groove plus a lit lower lip. */
export function Seam({ x, y, w, h }: { x: number; y: number; w: number; h: number }): ReactElement {
  return (
    <g fill="none">
      <rect x={x} y={y} width={w} height={h} rx={1} stroke="rgba(0,0,0,0.55)" strokeWidth={0.8} />
      <path
        d={`M${x + 1} ${y + h + 0.7} H${x + w - 0.5}`}
        stroke="rgba(255,255,255,0.07)"
        strokeWidth={0.6}
      />
    </g>
  );
}

export function Screw({ x, y }: { x: number; y: number }): ReactElement {
  return (
    <g>
      <circle cx={x} cy={y} r={1} fill="#0a0a0d" />
      <circle
        cx={x - 0.2}
        cy={y - 0.25}
        r={0.95}
        stroke="rgba(255,255,255,0.16)"
        strokeWidth={0.4}
        fill="none"
      />
    </g>
  );
}

/** Status LED with a tight bloom and a faint wash of its colour on the face it sits on. */
export function Led({
  u,
  x,
  y,
  color,
  delay = 0,
  dur = 2.6,
}: {
  u: string;
  x: number;
  y: number;
  color: string;
  delay?: number;
  dur?: number;
}): ReactElement {
  return (
    <g>
      <circle cx={x} cy={y} r={4.5} fill={color} opacity={0.12} filter={`url(#${u}-tight)`} />
      <circle
        cx={x}
        cy={y}
        r={1.1}
        fill={color}
        filter={`url(#${u}-bloom)`}
        className="iso-blink"
        style={{ '--delay': `${delay}s`, '--dur': `${dur}s` } as CSSVars}
      />
    </g>
  );
}

/** Dark port cut-out with a lit bottom lip. */
export function Port({
  x,
  y,
  w = 5,
  h = 3,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
}): ReactElement {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={0.5} fill="#060608" />
      <path
        d={`M${x + 0.4} ${y + h + 0.5} H${x + w - 0.4}`}
        stroke="rgba(255,255,255,0.09)"
        strokeWidth={0.5}
      />
    </g>
  );
}

/** Segment between two square footprints (half sizes ha / hb) along the line joining their centres. */
export function between(
  a: [number, number],
  b: [number, number],
  ha: number,
  hb: number,
): [Vec3, Vec3] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const exitA = Math.min(ha / Math.abs(dx || 1e-6), ha / Math.abs(dy || 1e-6));
  const enterB = 1 - Math.min(hb / Math.abs(dx || 1e-6), hb / Math.abs(dy || 1e-6));
  const t0 = exitA + 0.03;
  const t1 = enterB - 0.02;
  return [
    [a[0] + dx * t0, a[1] + dy * t0, 0],
    [a[0] + dx * t1, a[1] + dy * t1, 0],
  ];
}

/** Recessed floor channel with a faint lit conductor. */
export function Rail({ seg }: { seg: [Vec3, Vec3] }): ReactElement {
  const d = pathOf(seg);
  return (
    <g strokeLinecap="round">
      <path d={d} stroke="rgba(0,0,0,0.55)" strokeWidth={5} />
      <path d={d} stroke="rgba(255,255,255,0.05)" strokeWidth={3} transform="translate(0 0.8)" />
      <path d={d} stroke="rgba(255,255,255,0.18)" strokeWidth={0.7} />
    </g>
  );
}

export const N = 17;

// node half size

/** Fitted Chip width (mirrors the kit's default for string children with an accent). */
export const chipW = (label: string): number => Math.round(label.length * 6.3 + 36);
