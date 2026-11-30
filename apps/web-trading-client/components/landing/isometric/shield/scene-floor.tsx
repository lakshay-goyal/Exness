import type { V3 } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement } from 'react';

import { hull } from '../geometry/hull';
import { PROFIT } from '../IsoKit';
import { iso, pts, type Vec2 } from '../isometric';

/** Soft cast shadow + contact AO for an arbitrary footprint (world points on one z plane). */
export function FootShadow({
  u,
  foot,
  h,
  opacity = 1,
}: {
  u: string;
  foot: V3[];
  h: number;
  opacity?: number;
}): ReactElement {
  const len = Math.min(h, 90);
  const shifted = foot.map((q): V3 => [q[0] + len * 0.62, q[1] + len * 0.22, q[2]]);
  const cast = hull([...foot, ...shifted].map((q) => iso(...q)));
  const contact = hull(foot.map((q) => iso(...q)));
  const s = (list: Vec2[]): string => list.map((q) => `${q[0]},${q[1]}`).join(' ');
  return (
    <g opacity={opacity} pointerEvents="none">
      <polygon points={s(cast)} fill="#000" opacity={0.42} filter={`url(#${u}-soft)`} />
      <polygon
        points={s(contact)}
        fill="#000"
        opacity={0.7}
        filter={`url(#${u}-tight)`}
        transform="translate(0.6 1)"
      />
    </g>
  );
}

/** Ground grid that fades out radially (no hard-edged sheen polygon). */
export function GridFloor({
  u,
  rx,
  ry,
  step,
  cx = 0,
  cy = 0,
}: {
  u: string;
  rx: number;
  ry: number;
  step: number;
  cx?: number;
  cy?: number;
}): ReactElement {
  const span = Math.ceil((rx + ry * 2) / step) * step;
  const lines: string[] = [];
  for (let i = -span; i <= span + 0.01; i += step) {
    lines.push(pts([i, -span, 0], [i, span, 0]));
    lines.push(pts([-span, i, 0], [span, i, 0]));
  }
  const id = `${u}-gridmask`;
  return (
    <g pointerEvents="none">
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x={cx - rx}
        y={cy - ry}
        width={rx * 2}
        height={ry * 2}
      >
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${u}-floor-fade-mask)`} />
      </mask>
      <ellipse cx={cx} cy={cy} rx={rx * 0.8} ry={ry * 0.8} fill={`url(#${u}-floor-fade)`} />
      <g mask={`url(#${id})`} stroke="rgba(255,255,255,0.05)" strokeWidth={0.6}>
        {lines.map((p, i) => (
          <polyline key={i} points={p} />
        ))}
      </g>
    </g>
  );
}

/** Gradients the meshes rely on (add to `extraDefs`). */
export function ShadeDefs({ u }: { u: string }): ReactElement {
  return (
    <>
      <linearGradient id={`${u}-mao`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="0.55" stopColor="#000" stopOpacity="0.1" />
        <stop offset="1" stopColor="#000" stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id={`${u}-glare`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.025" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${u}-metalface`} x1="0" y1="0" x2="0.75" y2="1">
        <stop offset="0" stopColor="#77778a" />
        <stop offset="0.45" stopColor="#3c3c47" />
        <stop offset="1" stopColor="#1a1a20" />
      </linearGradient>
      <linearGradient id={`${u}-led`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={PROFIT} stopOpacity="0.2" />
        <stop offset="0.5" stopColor={PROFIT} stopOpacity="1" />
        <stop offset="1" stopColor={PROFIT} stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id={`${u}-spill`}>
        <stop offset="0" stopColor={PROFIT} stopOpacity="0.5" />
        <stop offset="1" stopColor={PROFIT} stopOpacity="0" />
      </radialGradient>
    </>
  );
}
