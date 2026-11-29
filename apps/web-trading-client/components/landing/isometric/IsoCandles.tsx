import type { Bar } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoCandles';
import { type ReactElement, type ReactNode, useId } from 'react';

import { Chip, type CSSVars, IsoSvg, Packet, Prism, PROFIT } from './IsoKit';
import { cleanId, iso, pathOf, planeMatrix, prism, pts, type Vec3 } from './isometric';

const AMBER = '#f0b90b';

const BARS: Bar[] = [
  { o: 10, c: 24, l: 4, h: 29 },
  { o: 24, c: 33, l: 19, h: 38 },
  { o: 33, c: 21, l: 17, h: 36 },
  { o: 21, c: 38, l: 19, h: 43 },
  { o: 38, c: 28, l: 25, h: 41 },
  { o: 28, c: 46, l: 26, h: 51 },
  { o: 46, c: 57, l: 42, h: 62 },
];

const S = 5.5; // body half size
const STEP = 23;
const BX = 30; // board half depth (x)
const BY = 82; // board half length (y)
const BH = 6; // board thickness
const VOL = [9, 13, 11, 16, 10, 18, 14];

/** y position of bar i: oldest at the front-left, newest at the back-right. */
const barY = (i: number): number => 69 - i * STEP;
/** Price → world z above the floor. */
const pz = (v: number): number => BH + 4 + v * 1.1;

function Face({
  plane,
  at,
  children,
}: {
  plane: 'top' | 'left' | 'right';
  at: Vec3;
  children: ReactNode;
}): ReactElement {
  return <g transform={planeMatrix(plane, at)}>{children}</g>;
}

/** Glossy coloured candle body (bull = emerald, bear = rose). */
function Body({
  u,
  y,
  z,
  h,
  bull,
}: {
  u: string;
  y: number;
  z: number;
  h: number;
  bull: boolean;
}): ReactElement {
  const f = prism({ x: -S, y: y - S, z, w: S * 2, d: S * 2, h });
  const k = bull ? 'bull' : 'bear';
  const z2 = z + h;
  return (
    <g>
      <polygon points={f.left} fill={`url(#${u}-${k}-l)`} />
      <polygon points={f.right} fill={`url(#${u}-${k}-r)`} />
      <polygon points={f.top} fill={`url(#${u}-${k}-t)`} />
      {/* rim + specular bevel */}
      <polyline
        points={pts([-S, y + S, z2], [-S, y - S, z2], [S, y - S, z2])}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth={0.5}
        fill="none"
      />
      <polyline
        points={pts([-S, y + S, z2], [S, y + S, z2], [S, y - S, z2])}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={0.7}
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d={pathOf([
          [S, y + S, z2],
          [S, y + S, z],
        ])}
        stroke="rgba(255,255,255,0.16)"
        strokeWidth={0.5}
      />
      {/* glossy vertical streak on the lit face */}
      <path
        d={pathOf([
          [-S + 3, y + S, z2 - 1.5],
          [-S + 3, y + S, z + 1.5],
        ])}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </g>
  );
}

function Wick({
  y,
  from,
  to,
  color,
}: {
  y: number;
  from: number;
  to: number;
  color: string;
}): ReactElement {
  const d = pathOf([
    [0, y, from],
    [0, y, to],
  ]);
  return (
    <g strokeLinecap="round">
      <path d={d} stroke={color} strokeOpacity={0.9} strokeWidth={1.7} />
      <path
        d={d}
        stroke="#fff"
        strokeOpacity={0.35}
        strokeWidth={0.4}
        transform="translate(-0.35 0)"
      />
    </g>
  );
}

/**
 * OHLC candles floating over a glass chart slab, fed on demand from the
 * Binance Kline API. The newest candle is still forming and ticks up/down.
 */
export function IsoCandles({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const last = BARS.length - 1;
  const liveBar = BARS[last] ?? { o: 0, h: 0, l: 0, c: 0 };
  const liveY = barY(last);

  // Kline API source node, plugged into the back of the slab
  const src = { x: -100, y: 42, n: 14, h: 20 };
  const rail: [Vec3, Vec3] = [
    [src.x + src.n + 2, src.y, 0],
    [-BX - 1, src.y, 0],
  ];

  // live-candle clip: everything above the body's bottom silhouette
  const [lx, ly] = iso(-S, liveY + S, pz(liveBar.o));
  const [fx, fy] = iso(S, liveY + S, pz(liveBar.o));
  const [rx, ry] = iso(S, liveY - S, pz(liveBar.o));

  const priceZ = pz(liveBar.c);
  const liveTop = iso(0, liveY, pz(liveBar.h));

  const grad = (id: string, a: string, b: string, x2 = 0.2): ReactElement => (
    <linearGradient id={`${u}-${id}`} x1="0" y1="0" x2={x2} y2="1">
      <stop offset="0" stopColor={a} />
      <stop offset="1" stopColor={b} />
    </linearGradient>
  );

  return (
    <IsoSvg
      u={u}
      viewBox="0 0 360 190"
      className={className}
      extraDefs={
        <>
          {grad('bull-t', '#a7f3d0', '#34d399', 1)}
          {grad('bull-l', '#10b981', '#065f46')}
          {grad('bull-r', '#047857', '#022c22')}
          {grad('bear-t', '#fecdd3', '#fb7185', 1)}
          {grad('bear-l', '#e11d48', '#881337')}
          {grad('bear-r', '#9f1239', '#3f0614')}
          <linearGradient id={`${u}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1b1b22" />
            <stop offset="1" stopColor="#0d0d11" />
          </linearGradient>
          <clipPath id={`${u}-live`}>
            <polygon
              points={`${lx - 1},${ly} ${fx},${fy + 0.6} ${rx + 1},${ry} ${rx + 1},-300 ${lx - 1},-300`}
            />
          </clipPath>
        </>
      }
    >
      <g transform="translate(180 124)">
        {/* soft ground sheen */}
        <ellipse cx={0} cy={-4} rx={170} ry={66} fill={`url(#${u}-floor-fade)`} />

        {/* ---------- Kline API source ---------- */}
        <path d={pathOf(rail)} stroke="rgba(0,0,0,0.55)" strokeWidth={5} strokeLinecap="round" />
        <path
          d={pathOf(rail)}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={0.7}
          strokeLinecap="round"
        />
        <Packet u={u} r={1.5} from={iso(...rail[0])} to={iso(...rail[1])} dur={2.4} color={AMBER} />
        <Packet
          u={u}
          r={1.5}
          from={iso(...rail[0])}
          to={iso(...rail[1])}
          dur={2.4}
          delay={1.2}
          color={AMBER}
        />
        <Prism u={u} x={src.x - src.n} y={src.y - src.n} w={src.n * 2} d={src.n * 2} h={src.h}>
          <Face plane="left" at={[src.x - src.n, src.y + src.n, src.h]}>
            <rect
              x={2.5}
              y={2.5}
              width={src.n * 2 - 5}
              height={src.h - 5}
              rx={1}
              stroke="rgba(0,0,0,0.55)"
              strokeWidth={0.8}
            />
            <g stroke="rgba(0,0,0,0.6)" strokeWidth={1}>
              {[0, 1, 2, 3, 4].map((k) => (
                <path key={k} d={`M${6 + k * 3.4} 6 V${src.h - 6}`} />
              ))}
            </g>
          </Face>
          <Face plane="right" at={[src.x + src.n, src.y + src.n, src.h]}>
            <circle cx={6} cy={7} r={4} fill={AMBER} opacity={0.14} filter={`url(#${u}-tight)`} />
            <circle
              cx={6}
              cy={7}
              r={1.1}
              fill={AMBER}
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--dur': '2.4s' } as CSSVars}
            />
            <rect x={12} y={5.5} width={5} height={3} rx={0.5} fill="#060608" />
          </Face>
        </Prism>
        <Prism
          u={u}
          x={src.x - src.n + 3}
          y={src.y - src.n + 3}
          z={src.h}
          w={src.n * 2 - 6}
          d={src.n * 2 - 6}
          h={2}
          tone="lit"
        />

        {/* ---------- glass chart slab ---------- */}
        <Prism u={u} x={-BX} y={-BY} w={BX * 2} d={BY * 2} h={BH}>
          <Face plane="top" at={[-BX, -BY, BH]}>
            <rect
              x={3}
              y={3}
              width={BX * 2 - 6}
              height={BY * 2 - 6}
              rx={2.5}
              fill={`url(#${u}-glass)`}
            />
            <rect
              x={3}
              y={3}
              width={BX * 2 - 6}
              height={BY * 2 - 6}
              rx={2.5}
              stroke="rgba(0,0,0,0.6)"
              strokeWidth={0.8}
            />
            <path
              d={`M4 ${BY * 2 - 2.4} H${BX * 2 - 4}`}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={0.5}
            />
            {/* time grid */}
            <g stroke="rgba(255,255,255,0.05)" strokeWidth={0.5}>
              {BARS.map((_, i) => (
                <path key={i} d={`M5 ${barY(i) + BY - STEP / 2} H${BX * 2 - 5}`} />
              ))}
              <path d={`M${BX} 5 V${BY * 2 - 5}`} />
            </g>
            {/* volume bars printed (emissive) on the glass */}
            {BARS.map((b, i) => {
              const v = VOL[i] ?? 10;
              return (
                <rect
                  key={i}
                  x={BX + 11}
                  y={barY(i) + BY - 3.5}
                  width={v}
                  height={7}
                  rx={0.8}
                  fill={b.c >= b.o ? PROFIT : '#fb7185'}
                  opacity={0.26}
                />
              );
            })}
          </Face>
          {/* port + status light on the front-right edge */}
          <Face plane="right" at={[BX, BY, BH]}>
            <circle cx={8} cy={BH / 2} r={0.9} fill={PROFIT} filter={`url(#${u}-bloom)`} />
            <rect x={14} y={BH / 2 - 1} width={10} height={2} rx={0.6} fill="#060608" />
          </Face>
        </Prism>

        {/* last-price line, behind the candles */}
        <path
          d={pathOf([
            [-S - 2, BY - 6, priceZ],
            [-S - 2, liveY - S, priceZ],
          ])}
          stroke={PROFIT}
          strokeOpacity={0.55}
          strokeWidth={0.7}
          strokeDasharray="2 3"
        />

        {/* ---------- candles: back (newest) to front (oldest) ---------- */}
        {BARS.map((b, i) => {
          const y = barY(i);
          const bull = b.c >= b.o;
          const color = bull ? PROFIT : '#fb7185';
          const lo = Math.min(b.o, b.c);
          const hi = Math.max(b.o, b.c);
          const live = i === last;
          const lift = pz(lo) - BH; // height above the glass
          const sh = pts(
            [-S + lift * 0.28, y - S + lift * 0.1, BH],
            [S + lift * 0.28, y - S + lift * 0.1, BH],
            [S + lift * 0.28, y + S + lift * 0.1, BH],
            [-S + lift * 0.28, y + S + lift * 0.1, BH],
          );
          const foot = pts([-S, y - S, BH], [S, y - S, BH], [S, y + S, BH], [-S, y + S, BH]);
          return (
            <g key={i}>
              {/* soft shadow, projected footprint + drop line on the glass */}
              <polygon
                points={sh}
                fill="#000"
                opacity={Math.max(0.22, 0.55 - lift * 0.006)}
                filter={`url(#${u}-soft)`}
              />
              <polygon
                points={foot}
                fill={color}
                fillOpacity={0.08}
                stroke={color}
                strokeOpacity={0.3}
                strokeWidth={0.6}
              />
              <path
                d={pathOf([
                  [0, y, BH],
                  [0, y, pz(b.l) - 1.5],
                ])}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={0.6}
                strokeDasharray="1.2 2"
              />
              <Wick y={y} from={pz(b.l)} to={pz(lo)} color={color} />
              {live ? (
                <g clipPath={`url(#${u}-live)`}>
                  <g className="iso-rise" style={{ '--rise': '4px', '--dur': '4.2s' } as CSSVars}>
                    <Body u={u} y={y} z={pz(lo)} h={pz(hi) - pz(lo)} bull={bull} />
                  </g>
                </g>
              ) : (
                <Body u={u} y={y} z={pz(lo)} h={pz(hi) - pz(lo)} bull={bull} />
              )}
              <Wick y={y} from={pz(hi)} to={pz(b.h)} color={color} />
            </g>
          );
        }).reverse()}

        <Chip
          u={u}
          at={[iso(src.x, src.y, 0)[0] + 4, -82]}
          accent={AMBER}
          className="iso-float"
          style={{ '--lift': '-3px' }}
        >
          Kline API
        </Chip>
        <Chip
          u={u}
          at={[liveTop[0] + 60, liveTop[1] + 12]}
          accent={PROFIT}
          className="iso-float"
          style={{ '--lift': '-3px', '--delay': '1.4s' }}
        >
          BTC · 1m
        </Chip>
      </g>
    </IsoSvg>
  );
}
