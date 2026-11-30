import { type ReactElement, useId } from 'react';

import { type CSSVars, IsoSvg, PROFIT } from '../IsoKit';
import { cleanId, iso, isoEllipse, pts, type Vec2 } from '../isometric';
import {
  Block,
  circle,
  extrude,
  FootShadow,
  GRAPHITE,
  lathe,
  MeshFaces,
  METAL,
  type P2,
  roundRect,
  type V3,
} from '../IsoShield';
import { CoinDefs } from './coin-materials';
import { FlatCoin } from './FlatCoin';
import { VB } from './scene-theme';

/* ---------------- balance scale ---------------- */

const ARM = 64;

const DROP = 44;

const TILT = 3;

const BOB = Math.round(iso(ARM, 0, 0)[0] * Math.sin((TILT * Math.PI) / 180) * 10) / 10;

const DUR = '7s';

function Pan({
  u: _u,
  side,
  children,
}: {
  u: string;
  side: 1 | -1;
  children?: ReactElement;
}): ReactElement {
  const cx = side * ARM;
  const hook: Vec2 = iso(cx, 0, 0);
  const rr = 22;
  const rimZ = -DROP;
  const rim = (deg: number): Vec2 => {
    const a = (deg * Math.PI) / 180;
    return iso(cx + rr * Math.cos(a), rr * Math.sin(a), rimZ);
  };
  const bowl = lathe({
    at: [cx, 0, rimZ - 7],
    profile: [
      [0, 0],
      [7, 0.2],
      [15, 2.4],
      [21, 6.2],
      [rr, 7],
      [rr - 1.4, 7.4],
      [14, 3.6],
      [0, 1.6],
    ],
    seg: 40,
    mat: METAL,
  });
  const chain = (to: Vec2, o: number): ReactElement => (
    <line
      x1={hook[0]}
      y1={hook[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={`rgba(220,220,230,${o})`}
      strokeWidth={0.8}
    />
  );
  return (
    <g className="iso-bob" style={{ '--bob': `${side * BOB}px`, '--dur': DUR } as CSSVars}>
      {chain(rim(225), 0.25)}
      <MeshFaces faces={bowl} />
      {children}
      {chain(rim(105), 0.5)}
      {chain(rim(-15), 0.5)}
      <circle cx={hook[0]} cy={hook[1]} r={2.3} fill="#d4d4d8" />
      <circle cx={hook[0] - 0.6} cy={hook[1] - 0.6} r={0.8} fill="#fff" />
    </g>
  );
}

/** Risk balancing — a polished balance weighing margin against exposure. */
export function IsoBalance({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const pivotZ = 112;
  const P = iso(0, 0, pivotZ);
  const base = lathe({
    at: [0, 0, 0],
    profile: [
      [0, 0],
      [46, 0],
      [46, 5.5],
      [44.4, 7.2],
      [33, 7.2],
      [33, 11.5],
      [31.4, 13],
      [0, 13],
    ],
    seg: 56,
    mat: GRAPHITE,
  });
  const collar = lathe({
    at: [0, 0, 13],
    profile: [
      [0, 0],
      [8, 0],
      [8, 3],
      [6.4, 4.6],
      [0, 4.6],
    ],
    seg: 32,
    mat: METAL,
  });
  const column = lathe({
    at: [0, 0, 17.6],
    profile: [
      [0, 0],
      [3.6, 0],
      [3.6, pivotZ - 22],
      [0, pivotZ - 22],
    ],
    seg: 22,
    mat: METAL,
  });
  const hub = lathe({
    at: [0, 0, pivotZ - 6],
    profile: [
      [0, 0],
      [7, 0],
      [7, 9],
      [5.6, 10.4],
      [0, 10.4],
    ],
    seg: 28,
    mat: METAL,
  });
  const finial = lathe({
    at: [0, 0, pivotZ + 4.4],
    profile: Array.from({ length: 9 }, (_, i): P2 => {
      const a = -Math.PI / 2 + (i / 8) * Math.PI;
      return [Math.max(0, 3.4 * Math.cos(a)), 3.4 + 3.4 * Math.sin(a)];
    }),
    seg: 18,
    mat: { c: [190, 190, 202], amb: 0.22, kd: 0.6, ks: 0.95, shin: 40 },
  });
  const beam = (from: number, to: number): ReactElement => {
    const ex = extrude({
      outline: roundRect(to - from, 6, 2.2, 3),
      at: [from, 3, 3],
      e1: [1, 0, 0],
      e2: [0, 0, -1],
      dir: [0, -1, 0],
      len: 6,
      mat: METAL,
    });
    return (
      <g transform={`translate(${P[0]} ${P[1]})`}>
        <g className="iso-tilt" style={{ '--tilt': `${TILT}deg`, '--dur': DUR } as CSSVars}>
          <MeshFaces faces={ex.sides} />
          <polygon points={pts(...ex.cap)} fill={`url(#${u}-metalface)`} />
          <path d={ex.far} stroke="rgba(255,255,255,0.4)" strokeWidth={0.7} />
        </g>
      </g>
    );
  };
  const baseTop = isoEllipse(0, 0, 13, 31.4);
  const ring = isoEllipse(0, 0, 7.2, 39);
  return (
    <IsoSvg u={u} viewBox={VB} className={className} extraDefs={<CoinDefs u={u} />}>
      <g transform="translate(122 181) scale(1.1)">
        <FootShadow u={u} foot={circle(46, 24).map((q): V3 => [q[0], q[1], 0])} h={18} />
        <MeshFaces faces={base} />
        <ellipse
          cx={baseTop.cx}
          cy={baseTop.cy}
          rx={baseTop.rx}
          ry={baseTop.ry}
          fill={`url(#${u}-disc)`}
        />
        <ellipse
          cx={ring.cx}
          cy={ring.cy}
          rx={ring.rx}
          ry={ring.ry}
          stroke={PROFIT}
          strokeWidth={0.9}
          opacity={0.75}
          filter={`url(#${u}-bloom)`}
        />

        {/* back half: left pan with the margin weight, rear beam */}
        <g transform={`translate(${P[0]} ${P[1]})`}>
          <Pan u={u} side={-1}>
            <g>
              <Block
                u={u}
                x={-ARM - 7}
                y={-7}
                z={-DROP - 7 + 2}
                w={14}
                d={14}
                h={11}
                r={2}
                mat={METAL}
                top={`url(#${u}-top-lit)`}
              />
            </g>
          </Pan>
        </g>
        {beam(-ARM - 6, -5)}

        <MeshFaces faces={collar} />
        <MeshFaces faces={column} />
        {beam(5, ARM + 6)}
        <MeshFaces faces={hub} />
        <MeshFaces faces={finial} />

        {/* front half: right pan carrying the leveraged exposure (coin stack) */}
        <g transform={`translate(${P[0]} ${P[1]})`}>
          <Pan u={u} side={1}>
            <g>
              {[0, 1, 2].map((i) => (
                <FlatCoin
                  key={i}
                  u={u}
                  x={ARM}
                  y={0}
                  z={-DROP - 7 + 2 + i * 4.2}
                  r={11}
                  h={4.2}
                  glyph={i === 2 ? '$' : undefined}
                />
              ))}
            </g>
          </Pan>
        </g>
      </g>
    </IsoSvg>
  );
}
