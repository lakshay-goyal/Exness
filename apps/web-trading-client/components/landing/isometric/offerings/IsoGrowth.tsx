import { type ReactElement, useId } from 'react';

import { IsoSvg, PROFIT } from '../IsoKit';
import { cleanId, pathOf, pts } from '../isometric';
import { Block, extrude, MeshFaces, type P2, type V3 } from '../IsoShield';
import { CoinDefs, EMERALD_SOLID } from './coin-materials';
import { FlatCoin } from './FlatCoin';
import { VB } from './scene-theme';

/** Thick polyline outline with an arrow head, in (u, v) plane coords. */
function arrowOutline(points: readonly P2[], w: number, headLen: number, headW: number): P2[] {
  const n = points.length;
  const E = points[n - 1] ?? [0, 0];
  const Bp = points[n - 2] ?? [0, 0];
  const dl = Math.hypot(E[0] - Bp[0], E[1] - Bp[1]) || 1;
  const dEnd: P2 = [(E[0] - Bp[0]) / dl, (E[1] - Bp[1]) / dl];
  const B: P2 = [E[0] - dEnd[0] * headLen, E[1] - dEnd[1] * headLen];
  const shaft: P2[] = [...points.slice(0, -1), B];
  const segN: P2[] = [];
  for (let i = 0; i < shaft.length - 1; i++) {
    const a = shaft[i] ?? [0, 0];
    const b = shaft[i + 1] ?? [0, 0];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    segN.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]);
  }
  const off = shaft.map((p, i): [P2, P2] => {
    const n1 = segN[Math.max(0, i - 1)] ?? [0, 1];
    const n2 = segN[Math.min(segN.length - 1, i)] ?? n1;
    const mx = n1[0] + n2[0];
    const my = n1[1] + n2[1];
    const ml = Math.hypot(mx, my) || 1;
    const m: P2 = [mx / ml, my / ml];
    const k = w / 2 / Math.max(0.35, m[0] * n2[0] + m[1] * n2[1]);
    return [
      [p[0] + m[0] * k, p[1] + m[1] * k],
      [p[0] - m[0] * k, p[1] - m[1] * k],
    ];
  });
  const nh = segN[segN.length - 1] ?? [0, 1];
  return [
    ...off.map((o) => o[0]),
    [B[0] + nh[0] * headW, B[1] + nh[1] * headW],
    E,
    [B[0] - nh[0] * headW, B[1] - nh[1] * headW],
    ...off.map((o) => o[1]).reverse(),
  ];
}

/** Crypto CFDs — rising bars with an extruded, self-lit arrow breaking out. */
export function IsoGrowth({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const baseH = 10;
  const bars = [
    { y: 24, h: 24 },
    { y: 2, h: 40 },
    { y: -20, h: 58 },
    { y: -42, h: 82 },
  ];
  // arrow lives in the plane x = AX (u → -y, v → down), just in front of the bars
  const AX = 17;
  const AY = 44;
  const at: V3 = [AX, AY, baseH];
  const path: P2[] = [
    [2, -12],
    [26, -40],
    [42, -31],
    [62, -60],
    [76, -53],
    [108, -104],
  ];
  const outline = arrowOutline(path, 8, 20, 11);
  const arrow = extrude({
    outline,
    at,
    e1: [0, -1, 0],
    e2: [0, 0, -1],
    dir: [-1, 0, 0],
    len: 7,
    mat: EMERALD_SOLID,
  });
  // glow the arrow throws onto the bars' front-right faces
  const barRight = bars.map((b) =>
    pts(
      [10, b.y, baseH],
      [10, b.y + 18, baseH],
      [10, b.y + 18, baseH + b.h],
      [10, b.y, baseH + b.h],
    ),
  );
  const reflect = outline.map((q): V3 => [10, AY - q[0], baseH - q[1]]);
  const floorStreak = pathOf(path.map((q): V3 => [AX + 3, AY - q[0], baseH]));
  return (
    <IsoSvg
      u={u}
      viewBox={VB}
      className={className}
      extraDefs={
        <>
          <CoinDefs u={u} />
          <linearGradient id={`${u}-arrowcap`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#1f9d72" />
            <stop offset="0.6" stopColor="#4ee2ac" />
            <stop offset="1" stopColor="#b7f7dc" />
          </linearGradient>
          <clipPath id={`${u}-barclip`}>
            {barRight.map((p, i) => (
              <polygon key={i} points={p} />
            ))}
          </clipPath>
        </>
      }
    >
      <g transform="translate(125 166) scale(1.05)">
        <Block u={u} x={-52} y={-52} w={104} d={104} h={baseH} r={10} />
        {/* engraved lanes on the base */}
        <g strokeWidth={0.7}>
          {[-26, 0, 26].map((g) => (
            <g key={g}>
              <path
                d={pathOf([
                  [-48, g + 0.6, baseH],
                  [48, g + 0.6, baseH],
                ])}
                stroke="rgba(255,255,255,0.06)"
              />
              <path
                d={pathOf([
                  [-48, g, baseH],
                  [48, g, baseH],
                ])}
                stroke="rgba(0,0,0,0.45)"
              />
            </g>
          ))}
        </g>
        <path
          d={floorStreak}
          stroke={PROFIT}
          strokeWidth={5}
          opacity={0.22}
          filter={`url(#${u}-soft)`}
          strokeLinejoin="round"
        />

        {/* crypto coins resting on the base */}
        <FlatCoin u={u} x={-36} y={34} z={baseH} r={13} shadow />
        <FlatCoin u={u} x={-36} y={34} z={baseH + 4.5} r={13} glyph="₿" />

        {bars.map((b, i) => (
          <Block
            key={i}
            u={u}
            x={-10}
            y={b.y}
            z={baseH}
            w={20}
            d={18}
            h={b.h}
            r={2.5}
            shadow
            top={i === bars.length - 1 ? `url(#${u}-top-lit)` : undefined}
          />
        ))}
        <g clipPath={`url(#${u}-barclip)`}>
          <polygon
            points={pts(...reflect)}
            fill={PROFIT}
            opacity={0.28}
            filter={`url(#${u}-blur)`}
          />
        </g>

        {/* extruded arrow */}
        <MeshFaces faces={arrow.sides} />
        <polygon
          points={pts(...arrow.cap)}
          fill={`url(#${u}-arrowcap)`}
          filter={`url(#${u}-bloom)`}
        />
        <path
          d={arrow.near}
          stroke="#d1fae5"
          strokeWidth={0.7}
          opacity={0.8}
          strokeLinecap="round"
        />
      </g>
    </IsoSvg>
  );
}
