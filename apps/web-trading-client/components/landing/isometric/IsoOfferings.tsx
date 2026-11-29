import { type ReactElement, useId } from 'react';

import { type CSSVars, IsoSvg, PROFIT } from './IsoKit';
import { cleanId, iso, isoEllipse, pathOf, planeMatrix, pts, type Vec2 } from './isometric';
import {
  Block,
  circle,
  extrude,
  FlagDiscs,
  FootShadow,
  GRAPHITE,
  lathe,
  type Mat,
  MeshFaces,
  METAL,
  type P2,
  roundRect,
  ShadeDefs,
  type V3,
} from './IsoShield';

/* Larger hero objects for the "Explore our offerings" cards. */

const VB = '0 0 250 230';
const MONO = 'var(--font-mono, ui-monospace), ui-monospace, monospace';
const SANS = 'var(--font-sans, ui-sans-serif), ui-sans-serif, system-ui';

/** Brushed silver for coins. */
const COIN: Mat = { c: [168, 168, 182], amb: 0.24, kd: 0.66, ks: 0.7, shin: 28 };
/** Self-lit emerald for the growth arrow. */
const EMERALD_SOLID: Mat = { c: [52, 211, 153], amb: 0.62, kd: 0.45, ks: 0.35, shin: 20 };

function CoinDefs({ u }: { u: string }): ReactElement {
  return (
    <>
      <ShadeDefs u={u} />
      <radialGradient id={`${u}-cointop`} cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#c9c9d4" />
        <stop offset="0.55" stopColor="#85858f" />
        <stop offset="1" stopColor="#4d4d57" />
      </radialGradient>
      <linearGradient id={`${u}-coinface`} x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#d4d4de" />
        <stop offset="0.45" stopColor="#8a8a96" />
        <stop offset="1" stopColor="#3f3f49" />
      </linearGradient>
    </>
  );
}

/** Coin lying flat: bevelled rim, milled edge, embossed ring and glyph. */
function FlatCoin({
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

/** Coin standing on edge in the front-left plane; `c` is the centre of its front face. */
function StandingCoin({ u, c, r, t }: { u: string; c: V3; r: number; t: number }): ReactElement {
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

/** Margin wallet — a vault box with a live USD balance; a coin drops into its slot. */
export function IsoWallet({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const bx = { x: -62, y: -40, w: 124, d: 80, h: 28 };
  const topZ = bx.h;
  const r = 35;
  const t = 8;
  const slot = { x: -36, y: -6, w: 72, d: 10 };
  const coinC: V3 = [0, slot.y + slot.d / 2 + t / 2, topZ + r + 10];
  const slotTop = roundRect(slot.w, slot.d, 4, 4).map(
    (q): V3 => [slot.x + q[0], slot.y + q[1], topZ],
  );
  const backWall = pts(
    [slot.x, slot.y, topZ],
    [slot.x + slot.w, slot.y, topZ],
    [slot.x + slot.w, slot.y, topZ - 7],
    [slot.x, slot.y, topZ - 7],
  );
  const coinShadow = isoEllipse(coinC[0] + 9, coinC[1] - 2, topZ, 20);
  const lip = (z: number): string =>
    pts([bx.x + 6, bx.y + bx.d, z], [bx.x + bx.w, bx.y + bx.d, z], [bx.x + bx.w, bx.y + 6, z]);
  return (
    <IsoSvg u={u} viewBox={VB} className={className} extraDefs={<CoinDefs u={u} />}>
      <g transform="translate(125 150) scale(1.12)">
        <Block u={u} {...bx} r={11} top={`url(#${u}-top)`} />
        {/* lid seam */}
        <polyline points={lip(topZ - 7)} stroke="rgba(0,0,0,0.55)" strokeWidth={1} fill="none" />
        <polyline
          points={lip(topZ - 8)}
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={0.6}
          fill="none"
        />
        {/* balance display on the front-left face */}
        <g transform={planeMatrix('left', [bx.x + 14, bx.y + bx.d, topZ - 11])}>
          <rect
            width={62}
            height={12}
            rx={2.5}
            fill="#060608"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={0.6}
          />
          <circle
            cx={6}
            cy={6}
            r={1.6}
            fill={PROFIT}
            filter={`url(#${u}-bloom)`}
            className="iso-pulse"
            style={{ '--lo': 0.5 } as CSSVars}
          />
          <text x={11} y={8.6} fontSize={7} fontFamily={MONO} fill={PROFIT} letterSpacing={0.2}>
            $10,000.00
          </text>
          <rect width={62} height={5} rx={2.5} fill="#fff" opacity={0.04} />
        </g>
        {/* slot: dark opening, lit far wall */}
        <clipPath id={`${u}-slot`}>
          <polygon points={pts(...slotTop)} />
        </clipPath>
        <polygon points={pts(...slotTop)} fill="#040405" />
        <g clipPath={`url(#${u}-slot)`}>
          <polygon points={backWall} fill="#2c2c34" />
          <polygon points={backWall} fill={`url(#${u}-mao)`} />
        </g>
        <polyline
          points={pts(
            [slot.x + 3, slot.y + slot.d, topZ],
            [slot.x + slot.w - 3, slot.y + slot.d, topZ],
          )}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={0.8}
          strokeLinecap="round"
        />
        <ellipse
          cx={coinShadow.cx}
          cy={coinShadow.cy}
          rx={coinShadow.rx}
          ry={coinShadow.ry * 0.7}
          fill="#000"
          opacity={0.45}
          filter={`url(#${u}-soft)`}
        />

        {/* coin stack */}
        {[0, 1, 2, 3].map((i) => (
          <FlatCoin
            key={i}
            u={u}
            x={40}
            y={22}
            z={topZ + i * 4.5}
            r={13}
            shadow={i === 0}
            glyph={i === 3 ? '$' : undefined}
          />
        ))}

        <g className="iso-float" style={{ '--lift': '-6px', '--dur': '5.5s' } as CSSVars}>
          <StandingCoin u={u} c={coinC} r={r} t={t} />
        </g>
      </g>
    </IsoSvg>
  );
}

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

/** Goal-based limits — flag planted on a stepped podium. */
export function IsoGoal({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  return (
    <IsoSvg u={u} viewBox={VB} className={className} extraDefs={<ShadeDefs u={u} />}>
      <g transform="translate(120 159) scale(1.1)">
        <FlagDiscs u={u} pole={92} />
      </g>
    </IsoSvg>
  );
}
