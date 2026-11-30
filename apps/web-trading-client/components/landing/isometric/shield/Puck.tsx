import type { V3 } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement } from 'react';

import { lathe } from '../geometry/lathe';
import { GRAPHITE } from '../geometry/materials';
import { MeshFaces } from '../geometry/MeshFaces';
import { circle } from '../geometry/outlines';
import { type CSSVars, PROFIT } from '../IsoKit';
import { COS30, iso } from '../isometric';
import { FootShadow } from './scene-floor';

/** Round emitter puck the shield hovers above. */
export function Puck({ u, x, y }: { u: string; x: number; y: number }): ReactElement {
  const faces = lathe({
    at: [x, y, 0],
    profile: [
      [0, 0],
      [30, 0],
      [30, 6.5],
      [28.6, 8.2],
      [0, 8.2],
    ],
    seg: 48,
    mat: GRAPHITE,
  });
  const top = iso(x, y, 8.2);
  const e = (rr: number): { rx: number; ry: number } => ({
    rx: rr * Math.SQRT2 * COS30,
    ry: rr * Math.SQRT2 * 0.5,
  });
  const disc = e(28.6);
  const ring = e(21);
  const sh = iso(x + 8, y + 3, 8.2);
  return (
    <g>
      <FootShadow u={u} foot={circle(30, 24, x, y).map((q): V3 => [q[0], q[1], 0])} h={10} />
      <MeshFaces faces={faces} />
      <ellipse cx={top[0]} cy={top[1]} rx={disc.rx} ry={disc.ry} fill={`url(#${u}-disc)`} />
      <ellipse
        cx={top[0]}
        cy={top[1]}
        rx={ring.rx + 2}
        ry={ring.ry + 1}
        stroke="rgba(0,0,0,0.6)"
        strokeWidth={2.2}
      />
      <ellipse
        cx={top[0]}
        cy={top[1]}
        rx={ring.rx}
        ry={ring.ry}
        fill={`url(#${u}-spill)`}
        opacity={0.35}
      />
      <ellipse
        cx={top[0]}
        cy={top[1]}
        rx={ring.rx}
        ry={ring.ry}
        stroke={PROFIT}
        strokeWidth={1.2}
        filter={`url(#${u}-bloom)`}
        className="iso-pulse"
        style={{ '--lo': 0.55, '--dur': '3.6s' } as CSSVars}
      />
      {/* contact shadow of the hovering shield */}
      <ellipse
        cx={sh[0]}
        cy={sh[1]}
        rx={22}
        ry={7}
        fill="#000"
        opacity={0.45}
        filter={`url(#${u}-soft)`}
      />
    </g>
  );
}
