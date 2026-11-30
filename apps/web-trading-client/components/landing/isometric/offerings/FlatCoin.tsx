import { type ReactElement } from 'react';

import { isoEllipse, planeMatrix } from '../isometric';
import { circle, FootShadow, lathe, MeshFaces, type V3 } from '../IsoShield';
import { COIN } from './coin-materials';
import { SANS } from './scene-theme';

/** Coin lying flat: bevelled rim, milled edge, embossed ring and glyph. */
export function FlatCoin({
  u,
  x,
  y,
  z,
  r,
  h = 4.5,
  glyph,
  shadow = false,
}: {
  u: string;
  x: number;
  y: number;
  z: number;
  r: number;
  h?: number;
  glyph?: string;
  shadow?: boolean;
}): ReactElement {
  const faces = lathe({
    at: [x, y, z],
    profile: [
      [0, 0],
      [r - 0.7, 0],
      [r, 0.7],
      [r, h - 0.9],
      [r - 0.9, h],
      [0, h],
    ],
    seg: 44,
    mat: COIN,
    reed: { segs: [2], k: 0.3 },
  });
  const top = isoEllipse(x, y, z + h, r - 0.9);
  const ring = isoEllipse(x, y, z + h, r * 0.74);
  return (
    <g>
      {shadow ? (
        <FootShadow u={u} foot={circle(r, 20, x, y).map((q): V3 => [q[0], q[1], z])} h={h * 2} />
      ) : null}
      <MeshFaces faces={faces} />
      <ellipse cx={top.cx} cy={top.cy} rx={top.rx} ry={top.ry} fill={`url(#${u}-cointop)`} />
      {/* raised rim ring: highlight on the far side, shadow on the near side */}
      <ellipse
        cx={ring.cx}
        cy={ring.cy + 0.5}
        rx={ring.rx}
        ry={ring.ry}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth={0.7}
      />
      <ellipse
        cx={ring.cx}
        cy={ring.cy}
        rx={ring.rx}
        ry={ring.ry}
        stroke="rgba(20,20,26,0.55)"
        strokeWidth={0.7}
      />
      {glyph ? (
        <g transform={planeMatrix('top', [x, y, z + h])}>
          <g
            transform="rotate(-45)"
            fontFamily={SANS}
            fontWeight={700}
            fontSize={r * 1.05}
            textAnchor="middle"
          >
            <text x={0.5} y={r * 0.38 + 0.8} fill="rgba(20,20,26,0.6)">
              {glyph}
            </text>
            <text x={-0.4} y={r * 0.38 - 0.5} fill="rgba(255,255,255,0.75)">
              {glyph}
            </text>
            <text x={0} y={r * 0.38} fill="#9a9aa6">
              {glyph}
            </text>
          </g>
        </g>
      ) : null}
    </g>
  );
}
