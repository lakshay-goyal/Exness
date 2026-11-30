import type { Mat } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement, type ReactNode } from 'react';

import { extrude } from '../geometry/extrude';
import { GRAPHITE } from '../geometry/materials';
import { MeshFaces } from '../geometry/MeshFaces';
import { roundRect } from '../geometry/outlines';
import { CastShadow } from '../IsoKit';
import { pts } from '../isometric';

/** Rounded-corner block resting on (x, y, z): the workhorse plinth / tier / bar. */
export function Block({
  u,
  x,
  y,
  z = 0,
  w,
  d,
  h,
  r = 4,
  mat = GRAPHITE,
  top,
  shadow,
  children,
}: {
  u: string;
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  r?: number;
  mat?: Mat;
  top?: string;
  shadow?: boolean;
  children?: ReactNode;
}): ReactElement {
  const ex = extrude({
    outline: roundRect(w, d, r),
    at: [x, y, z],
    e1: [1, 0, 0],
    e2: [0, 1, 0],
    dir: [0, 0, 1],
    len: h,
    mat,
  });
  return (
    <g>
      {(shadow ?? z === 0) ? <CastShadow u={u} x={x} y={y} z={z} w={w} d={d} h={h} /> : null}
      <MeshFaces faces={ex.sides} overlay={h > 4 ? `url(#${u}-mao)` : undefined} />
      <polygon points={pts(...ex.cap)} fill={top ?? `url(#${u}-top)`} />
      <path d={ex.far} stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />
      <path d={ex.near} stroke="rgba(255,255,255,0.32)" strokeWidth={0.8} strokeLinecap="round" />
      {children}
    </g>
  );
}
