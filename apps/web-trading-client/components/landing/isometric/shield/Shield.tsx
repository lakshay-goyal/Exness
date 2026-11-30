import type {
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement } from 'react';

import { extrude } from '../geometry/extrude';
import { METAL } from '../geometry/materials';
import { MeshFaces } from '../geometry/MeshFaces';
import { faceMatrix } from '../geometry/vector';
import { type CSSVars, PROFIT } from '../IsoKit';
import { pts } from '../isometric';

/* ------------------------------------------------------------------
 * Take-profit & stop-loss scene
 * ------------------------------------------------------------------ */

const SHIELD_PATH = 'M28 0 L54 9 V30 C54 48 43 59 28 66 C13 59 2 48 2 30 V9 Z';

/** Sampled shield outline matching SHIELD_PATH. */
function shieldOutline(): P2[] {
  const cubic = (p0: P2, p1: P2, p2: P2, p3: P2, n: number): P2[] =>
    Array.from({ length: n }, (_, i): P2 => {
      const t = (i + 1) / n;
      const m = 1 - t;
      return [
        m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
        m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
      ];
    });
  return [
    [28, 0],
    [54, 9],
    [54, 30],
    ...cubic([54, 30], [54, 48], [43, 59], [28, 66], 10),
    ...cubic([28, 66], [13, 59], [2, 48], [2, 30], 10),
    [2, 9],
  ];
}

/** Extruded metal shield in the front-left plane with an embossed inner plate and a glowing check. */
export function Shield({ u, at, scale = 1 }: { u: string; at: V3; scale?: number }): ReactElement {
  const outline = shieldOutline().map((q): P2 => [q[0] * scale, q[1] * scale]);
  const ex = extrude({
    outline,
    at,
    e1: [1, 0, 0],
    e2: [0, 0, -1],
    dir: [0, -1, 0],
    len: 9,
    mat: METAL,
  });
  const m = faceMatrix(at, [scale, 0, 0], [0, 0, -scale]);
  return (
    <g>
      <MeshFaces faces={ex.sides} />
      <polygon points={pts(...ex.cap)} fill={`url(#${u}-metalface)`} />
      <path d={ex.near} stroke="rgba(255,255,255,0.35)" strokeWidth={0.8} strokeLinecap="round" />
      <path d={ex.far} stroke="rgba(255,255,255,0.5)" strokeWidth={0.8} strokeLinecap="round" />
      <g transform={m}>
        {/* embossed inner plate: shadow below-right, highlight above-left */}
        <g transform="translate(28 33) scale(0.76) translate(-28 -33)">
          <path d={SHIELD_PATH} fill="#141418" transform="translate(1.2 1.6)" opacity={0.7} />
          <path d={SHIELD_PATH} fill="rgba(255,255,255,0.22)" transform="translate(-0.8 -0.8)" />
          <path d={SHIELD_PATH} fill={`url(#${u}-plate)`} />
        </g>
        <path
          d="M18 34 L25.5 41.5 L39 26"
          stroke="#0a3d2b"
          strokeWidth={4.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0.6 0.9)"
        />
        <path
          d="M18 34 L25.5 41.5 L39 26"
          stroke={PROFIT}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${u}-bloom)`}
          className="iso-pulse"
          style={{ '--lo': 0.7, '--dur': '3.6s' } as CSSVars}
        />
        <path
          d="M18 34 L25.5 41.5 L39 26"
          stroke="#d1fae5"
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
        />
        {/* glare sweep across the face */}
        <path d="M6 10 L30 2 L12 44 L4 30 Z" fill="#fff" opacity={0.06} />
      </g>
    </g>
  );
}
