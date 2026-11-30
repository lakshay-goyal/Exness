import { type ReactElement, type ReactNode } from 'react';

import { type CSSVars } from '../IsoKit';
import { pathOf, planeMatrix, type Vec3 } from '../isometric';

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
