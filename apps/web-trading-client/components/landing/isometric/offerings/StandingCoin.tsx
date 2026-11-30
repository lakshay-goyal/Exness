import { type ReactElement } from 'react';

import { planeMatrix, pts } from '../isometric';
import { circle, extrude, MeshFaces, type V3 } from '../IsoShield';
import { COIN } from './coin-materials';
import { SANS } from './scene-theme';

/** Coin standing on edge in the front-left plane; `c` is the centre of its front face. */
export function StandingCoin({
  u,
  c,
  r,
  t,
}: {
  u: string;
  c: V3;
  r: number;
  t: number;
}): ReactElement {
  const ex = extrude({
    outline: circle(r, 64),
    at: c,
    e1: [1, 0, 0],
    e2: [0, 0, -1],
    dir: [0, -1, 0],
    len: t,
    mat: COIN,
    reed: 0.32,
  });
  return (
    <g>
      <MeshFaces faces={ex.sides} />
      <polygon points={pts(...ex.cap)} fill={`url(#${u}-coinface)`} />
      <path d={ex.far} stroke="rgba(255,255,255,0.55)" strokeWidth={0.8} strokeLinecap="round" />
      <path d={ex.near} stroke="rgba(0,0,0,0.35)" strokeWidth={0.8} strokeLinecap="round" />
      <g transform={planeMatrix('left', c)}>
        {/* raised rim + recessed field */}
        <circle r={r - 4.5} fill="rgba(0,0,0,0.1)" />
        <circle
          r={r - 4.5}
          stroke="rgba(20,20,26,0.5)"
          strokeWidth={1}
          transform="translate(-0.6 -0.6)"
        />
        <circle
          r={r - 4.5}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth={0.8}
          transform="translate(0.5 0.6)"
        />
        <circle
          r={r - 7}
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={0.6}
          strokeDasharray="1.2 2.2"
        />
        <g fontFamily={SANS} fontWeight={700} fontSize={r * 1.05} textAnchor="middle">
          <text x={0.9} y={r * 0.36 + 1.2} fill="rgba(15,15,20,0.55)">
            $
          </text>
          <text x={-0.7} y={r * 0.36 - 0.8} fill="rgba(255,255,255,0.8)">
            $
          </text>
          <text x={0} y={r * 0.36} fill="#8d8d99">
            $
          </text>
        </g>
        {/* specular glint */}
        <path
          d={`M${-r * 0.72} ${-r * 0.25} A${r * 0.78} ${r * 0.78} 0 0 1 ${-r * 0.2} ${-r * 0.75}`}
          stroke="#fff"
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.35}
        />
      </g>
    </g>
  );
}
