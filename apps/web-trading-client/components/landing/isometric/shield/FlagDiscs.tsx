import type { P2 } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement } from 'react';

import { cloth } from '../geometry/cloth';
import { lathe } from '../geometry/lathe';
import { CHROME, EMERALD_CLOTH, METAL } from '../geometry/materials';
import { MeshFaces } from '../geometry/MeshFaces';
import { r2 } from '../geometry/vector';
import { PROFIT } from '../IsoKit';
import { COS30, iso, pts } from '../isometric';
import { Block } from './Block';

/* ------------------------------------------------------------------
 * Goal flag on a stepped podium (shared with the Offerings "Goal" card)
 * ------------------------------------------------------------------ */

/** Stepped podium with an emerald light seam, a chrome pole and a cloth flag. Drawn around the world origin. */
export function FlagDiscs({ u, pole = 86 }: { u: string; pole?: number }): ReactElement {
  const tiers = [
    { s: 50, h: 11 },
    { s: 37, h: 10 },
    { s: 24, h: 10 },
  ];
  let z = 0;
  const placed = tiers.map((t) => {
    const out = { ...t, z };
    z += t.h;
    return out;
  });
  const topZ = z;
  const t3 = placed[2] ?? { s: 24, h: 10, z: 21 };
  const seamZ = t3.z + 0.2;
  const seam = pts(
    [-t3.s - 1.5, t3.s + 1.5, seamZ],
    [t3.s + 1.5, t3.s + 1.5, seamZ],
    [t3.s + 1.5, -t3.s - 1.5, seamZ],
  );
  const poleTop = topZ + pole;
  const poleFaces = [
    ...lathe({
      at: [0, 0, topZ],
      profile: [
        [0, 0],
        [6, 0],
        [6, 2.4],
        [4.6, 3.6],
        [0, 3.6],
      ],
      seg: 28,
      mat: METAL,
    }),
  ];
  const shaft = lathe({
    at: [0, 0, topZ + 3.6],
    profile: [
      [0, 0],
      [1.9, 0],
      [1.9, pole - 3.6],
      [0, pole - 3.6],
    ],
    seg: 18,
    mat: CHROME,
  });
  const ballProfile: P2[] = Array.from({ length: 9 }, (_, i): P2 => {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    return [r2(3.6 * Math.cos(a)), r2(3.6 + 3.6 * Math.sin(a))];
  });
  const ball = lathe({ at: [0, 0, poleTop - 0.5], profile: ballProfile, seg: 20, mat: CHROME });
  const flag = cloth({
    at: [1.6, 0, poleTop - 5],
    e1: [1, 0, 0],
    e2: [0, 0, -1],
    nrm: [0, 1, 0],
    w: 62,
    h: 38,
    nu: 30,
    nv: 8,
    amp: 7,
    waves: 1.5,
    phase: 0.4,
    droop: 7,
    mat: EMERALD_CLOTH,
  });
  // cloth sleeve wrapped around the pole at the hoist
  const sleeve = lathe({
    at: [0, 0, poleTop - 5 - 38],
    profile: [
      [0, 0],
      [2.8, 0],
      [2.8, 38.5],
      [0, 38.5],
    ],
    seg: 16,
    mat: { ...EMERALD_CLOTH, c: [34, 150, 108] },
  });
  const spill = iso(t3.s + 10, t3.s + 10, t3.z);
  const ringTop = iso(0, 0, topZ);
  return (
    <g>
      {placed.map((t, i) => (
        <Block
          key={i}
          u={u}
          x={-t.s}
          y={-t.s}
          z={t.z}
          w={t.s * 2}
          d={t.s * 2}
          h={t.h}
          r={6 - i}
          top={i === 2 ? `url(#${u}-top-lit)` : undefined}
          shadow={i === 0 ? true : false}
        />
      ))}
      {/* emerald light seam under the top tier, spilling onto the step below */}
      <ellipse
        cx={spill[0] - 18}
        cy={spill[1] - 6}
        rx={46}
        ry={16}
        fill={`url(#${u}-spill)`}
        opacity={0.28}
      />
      <polyline
        points={seam}
        stroke={PROFIT}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${u}-bloom)`}
        opacity={0.9}
      />
      {/* engraved target rings on the top tier */}
      {[16, 10].map((rr) => {
        const e = { rx: rr * Math.SQRT2 * COS30, ry: rr * Math.SQRT2 * 0.5 };
        return (
          <g key={rr}>
            <ellipse
              cx={ringTop[0]}
              cy={ringTop[1] + 0.7}
              rx={e.rx}
              ry={e.ry}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={0.7}
            />
            <ellipse
              cx={ringTop[0]}
              cy={ringTop[1]}
              rx={e.rx}
              ry={e.ry}
              stroke="rgba(0,0,0,0.55)"
              strokeWidth={0.8}
            />
          </g>
        );
      })}
      <MeshFaces faces={poleFaces} />
      <MeshFaces faces={shaft} />
      <MeshFaces faces={ball} />
      <MeshFaces faces={sleeve} />
      <MeshFaces faces={flag} />
    </g>
  );
}
