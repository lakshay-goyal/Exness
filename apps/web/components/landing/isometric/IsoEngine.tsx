import { type ReactElement, type ReactNode, useId } from 'react';

import {
  Chip,
  type CSSVars,
  Cylinder,
  Floor,
  IsoSvg,
  Packet,
  Prism,
  PROFIT,
  VIOLET,
} from './IsoKit';
import { cleanId, COS30, iso, pathOf, planeMatrix, type Vec2, type Vec3 } from './isometric';

const AMBER = '#f0b90b';

/** World floor point that projects to a given screen offset (inverse of `iso` at z = 0). */
function onFloor(sx: number, sy: number): [number, number] {
  const a = sx / COS30;
  return [(a + 2 * sy) / 2, (2 * sy - a) / 2];
}

/** Draw a flat 2D sketch onto one face of a box (see `planeMatrix`). */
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

/** Engraved panel seam: dark groove plus a lit lower lip. */
function Seam({ x, y, w, h }: { x: number; y: number; w: number; h: number }): ReactElement {
  return (
    <g fill="none">
      <rect x={x} y={y} width={w} height={h} rx={1} stroke="rgba(0,0,0,0.55)" strokeWidth={0.8} />
      <path
        d={`M${x + 1} ${y + h + 0.7} H${x + w - 0.5}`}
        stroke="rgba(255,255,255,0.07)"
        strokeWidth={0.6}
      />
    </g>
  );
}

function Screw({ x, y }: { x: number; y: number }): ReactElement {
  return (
    <g>
      <circle cx={x} cy={y} r={1} fill="#0a0a0d" />
      <circle
        cx={x - 0.2}
        cy={y - 0.25}
        r={0.95}
        stroke="rgba(255,255,255,0.16)"
        strokeWidth={0.4}
        fill="none"
      />
    </g>
  );
}

/** Status LED with a tight bloom and a faint wash of its colour on the face it sits on. */
function Led({
  u,
  x,
  y,
  color,
  delay = 0,
  dur = 2.6,
}: {
  u: string;
  x: number;
  y: number;
  color: string;
  delay?: number;
  dur?: number;
}): ReactElement {
  return (
    <g>
      <circle cx={x} cy={y} r={4.5} fill={color} opacity={0.12} filter={`url(#${u}-tight)`} />
      <circle
        cx={x}
        cy={y}
        r={1.1}
        fill={color}
        filter={`url(#${u}-bloom)`}
        className="iso-blink"
        style={{ '--delay': `${delay}s`, '--dur': `${dur}s` } as CSSVars}
      />
    </g>
  );
}

/** Dark port cut-out with a lit bottom lip. */
function Port({
  x,
  y,
  w = 5,
  h = 3,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
}): ReactElement {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={0.5} fill="#060608" />
      <path
        d={`M${x + 0.4} ${y + h + 0.5} H${x + w - 0.4}`}
        stroke="rgba(255,255,255,0.09)"
        strokeWidth={0.5}
      />
    </g>
  );
}

/** Segment between two square footprints (half sizes ha / hb) along the line joining their centres. */
function between(a: [number, number], b: [number, number], ha: number, hb: number): [Vec3, Vec3] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const exitA = Math.min(ha / Math.abs(dx || 1e-6), ha / Math.abs(dy || 1e-6));
  const enterB = 1 - Math.min(hb / Math.abs(dx || 1e-6), hb / Math.abs(dy || 1e-6));
  const t0 = exitA + 0.03;
  const t1 = enterB - 0.02;
  return [
    [a[0] + dx * t0, a[1] + dy * t0, 0],
    [a[0] + dx * t1, a[1] + dy * t1, 0],
  ];
}

/** Recessed floor channel with a faint lit conductor. */
function Rail({ seg }: { seg: [Vec3, Vec3] }): ReactElement {
  const d = pathOf(seg);
  return (
    <g strokeLinecap="round">
      <path d={d} stroke="rgba(0,0,0,0.55)" strokeWidth={5} />
      <path d={d} stroke="rgba(255,255,255,0.05)" strokeWidth={3} transform="translate(0 0.8)" />
      <path d={d} stroke="rgba(255,255,255,0.18)" strokeWidth={0.7} />
    </g>
  );
}

const N = 17; // node half size

/** Fitted Chip width (mirrors the kit's default for string children with an accent). */
const chipW = (label: string): number => Math.round(label.length * 6.3 + 36);

/**
 * Featured illustration: the in-memory matching engine. Binance bookTicker
 * prices and `/rpc` orders (HTTP from the API) come in on the left; balances
 * and positions commit to Convex, and closed orders are XADDed to
 * `stream:dbStorage` on the right.
 */
export function IsoEngine({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());

  // node centres, placed by screen position so the scene reads left → right
  const feed = onFloor(-196, -50);
  const api = onFloor(-196, 30);
  const state = onFloor(196, -50);
  const events = onFloor(196, 30);

  const P = 46; // plinth half size
  const C = 34; // core blade half size
  const TIER = 20;
  const GAP = 3;
  const tierZ = [0, 1, 2].map((i) => 7 + GAP + i * (TIER + GAP));
  const topZ = 7 + GAP + 2 * (TIER + GAP) + TIER;

  const rFeed = between(feed, [0, 0], N, P);
  const rApi = between(api, [0, 0], N, P);
  const rState = between([0, 0], state, P, N + 2);
  const rEvents = between([0, 0], events, P, N);
  const sp = (v: Vec3): Vec2 => iso(v[0], v[1], v[2]);

  // chips sit just outside their node, sized to their label
  const NODE_EDGE = 226;
  const chipL = (c: [number, number], label: string): Vec2 => {
    const [, y] = iso(c[0], c[1], 0);
    return [-(NODE_EDGE + 8 + chipW(label) / 2), y - 12];
  };
  const chipR = (c: [number, number], label: string): Vec2 => {
    const [, y] = iso(c[0], c[1], 0);
    return [NODE_EDGE + 8 + chipW(label) / 2, y - 12];
  };

  return (
    <IsoSvg
      u={u}
      viewBox="0 0 708 200"
      className={className}
      extraDefs={
        <>
          <linearGradient id={`${u}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1d1b26" />
            <stop offset="0.55" stopColor="#111117" />
            <stop offset="1" stopColor="#0b0b0f" />
          </linearGradient>
          <linearGradient id={`${u}-sheen`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.07" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${u}-core-light`}>
            <stop offset="0" stopColor={VIOLET} stopOpacity="0.55" />
            <stop offset="0.45" stopColor={VIOLET} stopOpacity="0.12" />
            <stop offset="1" stopColor={VIOLET} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${u}-vignette`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.35" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask
            id={`${u}-floormask`}
            maskUnits="userSpaceOnUse"
            x="-336"
            y="-122"
            width="708"
            height="200"
          >
            <ellipse cx="18" cy="12" rx="345" ry="118" fill={`url(#${u}-vignette)`} />
          </mask>
          <linearGradient id={`${u}-screen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1608" />
            <stop offset="1" stopColor="#0b0a06" />
          </linearGradient>
        </>
      }
    >
      <g transform="translate(336 122)">
        <g mask={`url(#${u}-floormask)`}>
          <Floor u={u} size={270} step={27} />
        </g>

        {/* violet light spill from the plinth's LED strip onto the floor */}
        <polygon
          points={[
            iso(-P - 2, P + 2, 0),
            iso(P + 2, P + 2, 0),
            iso(P + 2, -P - 2, 0),
            iso(P + 16, -P - 2, 0),
            iso(P + 16, P + 16, 0),
            iso(-P - 2, P + 16, 0),
          ]
            .map((q) => q.join(','))
            .join(' ')}
          fill={VIOLET}
          opacity={0.09}
          filter={`url(#${u}-soft)`}
        />

        {/* floor channels + traffic */}
        <Rail seg={rFeed} />
        <Rail seg={rApi} />
        <Rail seg={rState} />
        <Rail seg={rEvents} />
        <Packet u={u} r={1.5} from={sp(rFeed[0])} to={sp(rFeed[1])} dur={2.2} color={AMBER} />
        <Packet
          u={u}
          r={1.5}
          from={sp(rFeed[0])}
          to={sp(rFeed[1])}
          dur={2.2}
          delay={1.1}
          color={AMBER}
        />
        <Packet u={u} r={1.5} from={sp(rApi[0])} to={sp(rApi[1])} dur={2.6} delay={0.4} />
        <Packet u={u} r={1.5} from={sp(rApi[0])} to={sp(rApi[1])} dur={2.6} delay={1.7} />
        <Packet
          u={u}
          r={1.5}
          from={sp(rEvents[0])}
          to={sp(rEvents[1])}
          dur={2.4}
          delay={0.2}
          color={VIOLET}
        />
        <Packet
          u={u}
          r={1.5}
          from={sp(rEvents[0])}
          to={sp(rEvents[1])}
          dur={2.4}
          delay={1.4}
          color={VIOLET}
        />
        <Packet
          u={u}
          r={1.5}
          from={sp(rState[0])}
          to={sp(rState[1])}
          dur={3.2}
          delay={0.6}
          color="#e4e4e7"
        />
        <Packet
          u={u}
          r={1.2}
          from={sp(rState[1])}
          to={sp(rState[0])}
          dur={3.2}
          delay={2.2}
          color="#a1a1aa"
        />

        {/* ---------- back row: price feed (left) + Convex state store (right) ---------- */}
        <FeedNode u={u} c={feed} />
        <StateNode u={u} c={state} />

        {/* ---------- engine core ---------- */}
        <Prism u={u} x={-P} y={-P} w={P * 2} d={P * 2} h={7}>
          {/* LED strip recessed into the plinth */}
          <path
            d={pathOf([
              [-P + 6, P, 3.5],
              [P - 2, P, 3.5],
            ])}
            stroke={VIOLET}
            strokeWidth={1}
            opacity={0.75}
            filter={`url(#${u}-bloom)`}
          />
          <path
            d={pathOf([
              [P, P - 2, 3.5],
              [P, -P + 6, 3.5],
            ])}
            stroke={VIOLET}
            strokeWidth={1}
            opacity={0.45}
            filter={`url(#${u}-bloom)`}
          />
        </Prism>
        {tierZ.map((z, i) => (
          <g key={i}>
            <Prism
              u={u}
              x={-C + 3}
              y={-C + 3}
              z={z - GAP}
              w={(C - 3) * 2}
              d={(C - 3) * 2}
              h={GAP}
              tone="dark"
            />
            <Prism
              u={u}
              x={-C}
              y={-C}
              z={z}
              w={C * 2}
              d={C * 2}
              h={TIER}
              tone={i === 2 ? 'lit' : 'default'}
            >
              {/* front-left face: vent grille + drive bays */}
              <Face plane="left" at={[-C, C, z + TIER]}>
                <Seam x={3} y={3} w={C * 2 - 6} h={TIER - 6} />
                <g stroke="rgba(0,0,0,0.6)" strokeWidth={1.2} strokeLinecap="round">
                  {Array.from({ length: 7 }, (_, k) => (
                    <path key={k} d={`M${8 + k * 3.6} 6.5 V${TIER - 6.5}`} />
                  ))}
                </g>
                <g stroke="rgba(255,255,255,0.07)" strokeWidth={0.5}>
                  {Array.from({ length: 7 }, (_, k) => (
                    <path key={k} d={`M${9 + k * 3.6} 6.5 V${TIER - 6.5}`} />
                  ))}
                </g>
                {[0, 1, 2].map((k) => (
                  <g key={k}>
                    <rect
                      x={38 + k * 9}
                      y={6}
                      width={7}
                      height={TIER - 12}
                      rx={0.6}
                      fill="#0e0e12"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth={0.4}
                    />
                    <circle
                      cx={41.5 + k * 9}
                      cy={TIER - 8}
                      r={0.6}
                      fill={k === i ? PROFIT : 'rgba(255,255,255,0.35)'}
                    />
                  </g>
                ))}
                <Screw x={1.6} y={TIER / 2} />
                <Screw x={C * 2 - 1.6} y={TIER / 2} />
              </Face>
              {/* front-right face: status LEDs + ports */}
              <Face plane="right" at={[C, C, z + TIER]}>
                <Seam x={3} y={3} w={C * 2 - 6} h={TIER - 6} />
                <Led u={u} x={9} y={TIER / 2} color={PROFIT} delay={i * 0.7} dur={2.2 + i * 0.3} />
                <Led u={u} x={14} y={TIER / 2} color="#ffffff" delay={i * 0.5 + 0.4} dur={3.1} />
                <Port x={24} y={TIER / 2 - 1.5} />
                <Port x={31} y={TIER / 2 - 1.5} />
                <Port x={38} y={TIER / 2 - 1.5} />
                <Port x={49} y={TIER / 2 - 2} w={11} h={4} />
              </Face>
            </Prism>
          </g>
        ))}
        {/* top: recessed glass panel with the emissive engine glyph */}
        <Face plane="top" at={[-C, -C, topZ]}>
          <rect
            x={6}
            y={6}
            width={C * 2 - 12}
            height={C * 2 - 12}
            rx={3}
            fill={`url(#${u}-glass)`}
          />
          <rect
            x={6}
            y={6}
            width={C * 2 - 12}
            height={C * 2 - 12}
            rx={3}
            stroke="rgba(0,0,0,0.7)"
            strokeWidth={1}
          />
          <path
            d={`M7 ${C * 2 - 5.4} H${C * 2 - 7} V7`}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={0.6}
            fill="none"
          />
          <circle cx={C} cy={C} r={24} fill={`url(#${u}-core-light)`} />
          <Screw x={2.6} y={2.6} />
          <Screw x={C * 2 - 2.6} y={2.6} />
          <Screw x={2.6} y={C * 2 - 2.6} />
          <Screw x={C * 2 - 2.6} y={C * 2 - 2.6} />
        </Face>
        <Face plane="top" at={[0, 0, topZ]}>
          <g className="iso-spin" style={{ '--dur': '24s' } as CSSVars}>
            <circle
              r={19}
              stroke="#c4b5fd"
              strokeOpacity={0.55}
              strokeWidth={1}
              strokeDasharray="12 5 2 5"
            />
          </g>
          <g
            className="iso-spin"
            style={{ '--dur': '14s', animationDirection: 'reverse' } as CSSVars}
          >
            <circle
              r={12}
              stroke="#ddd6fe"
              strokeOpacity={0.35}
              strokeWidth={0.8}
              strokeDasharray="2.5 3.5"
            />
          </g>
          <circle r={4} fill="#ede9fe" filter={`url(#${u}-bloom)`} />
          <circle r={1.6} fill="#fff" />
          {[0, 90, 180, 270].map((a) => (
            <line
              key={a}
              x1={0}
              y1={-25}
              x2={0}
              y2={-22}
              stroke="rgba(221,214,254,0.5)"
              strokeWidth={1}
              transform={`rotate(${a})`}
            />
          ))}
        </Face>
        {/* glass sheen across the panel */}
        <Face plane="top" at={[-C, -C, topZ]}>
          <rect
            x={6}
            y={6}
            width={C * 2 - 12}
            height={C * 2 - 12}
            rx={3}
            fill={`url(#${u}-sheen)`}
          />
        </Face>

        {/* ---------- front row: order API (left) + event stream (right) ---------- */}
        <ApiNode u={u} c={api} />
        <EventsNode u={u} c={events} />

        {/* labels */}
        <Chip
          u={u}
          at={chipL(feed, 'bookTicker')}
          accent={AMBER}
          className="iso-float"
          style={{ '--lift': '-3px', '--delay': '0.4s' }}
        >
          bookTicker
        </Chip>
        <Chip
          u={u}
          at={chipL(api, '/rpc')}
          accent="#e4e4e7"
          className="iso-float"
          style={{ '--lift': '-3px', '--delay': '1.3s' }}
        >
          /rpc
        </Chip>
        <Chip
          u={u}
          at={chipR(state, 'convex')}
          accent="#e4e4e7"
          className="iso-float"
          style={{ '--lift': '-3px', '--delay': '2s' }}
        >
          convex
        </Chip>
        <Chip
          u={u}
          at={chipR(events, 'stream:dbStorage')}
          accent={VIOLET}
          className="iso-float"
          style={{ '--lift': '-3px', '--delay': '0.9s' }}
        >
          stream:dbStorage
        </Chip>
        <Chip
          u={u}
          at={[112, iso(C, -C, topZ)[1] - 22]}
          accent={PROFIT}
          className="iso-float"
          style={{ '--lift': '-3px', '--dur': '7s' }}
        >
          {'fill < 1ms'}
        </Chip>
      </g>
    </IsoSvg>
  );
}

/** Binance bookTicker WebSocket ingest: box with a tiny live screen and an antenna. */
function FeedNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const h = 22;
  const x = cx - N;
  const y = cy - N;
  const spark = [9, 6, 7.5, 4.5, 5.5, 2.8, 3.6];
  return (
    <g>
      <Prism u={u} x={x} y={y} w={N * 2} d={N * 2} h={h}>
        <Face plane="left" at={[x, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={h - 5} />
          {/* tiny live screen */}
          <rect
            x={5}
            y={5}
            width={18}
            height={11}
            rx={1}
            fill={`url(#${u}-screen)`}
            stroke="rgba(0,0,0,0.7)"
            strokeWidth={0.6}
          />
          <polyline
            points={spark.map((v, i) => `${6.5 + i * 2.5},${4 + v}`).join(' ')}
            stroke={AMBER}
            strokeWidth={0.8}
            strokeLinejoin="round"
            filter={`url(#${u}-bloom)`}
          />
          <Port x={26} y={8} w={4} h={2.5} />
          <Port x={26} y={12} w={4} h={2.5} />
        </Face>
        <Face plane="right" at={[x + N * 2, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={h - 5} />
          <Led u={u} x={6} y={h / 2} color={PROFIT} dur={1.6} />
        </Face>
      </Prism>
      <Prism u={u} x={x + 4} y={y + 4} z={h} w={N * 2 - 8} d={N * 2 - 8} h={2} tone="lit" />
      {/* antenna */}
      <Cylinder u={u} x={cx - 7} y={cy - 7} z={h + 2} r={2.4} h={2} />
      <path
        d={pathOf([
          [cx - 7, cy - 7, h + 4],
          [cx - 7, cy - 7, h + 20],
        ])}
        stroke="#3a3a44"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path
        d={pathOf([
          [cx - 7, cy - 7, h + 4],
          [cx - 7, cy - 7, h + 20],
        ])}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth={0.4}
        transform="translate(-0.4 0)"
      />
      {(() => {
        const [ax, ay] = iso(cx - 7, cy - 7, h + 21);
        return (
          <g>
            <circle cx={ax} cy={ay} r={5} fill={AMBER} opacity={0.14} filter={`url(#${u}-tight)`} />
            <circle
              cx={ax}
              cy={ay}
              r={1.6}
              fill={AMBER}
              filter={`url(#${u}-bloom)`}
              className="iso-pulse"
              style={{ '--lo': 0.45, '--dur': '2.2s' } as CSSVars}
            />
          </g>
        );
      })()}
    </g>
  );
}

/** Order API server: rack-style box with ports and status lights. */
function ApiNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const h = 26;
  const x = cx - N;
  const y = cy - N;
  return (
    <g>
      <Prism u={u} x={x} y={y} w={N * 2} d={N * 2} h={h}>
        <Face plane="left" at={[x, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={10} />
          <Seam x={2.5} y={14.5} w={N * 2 - 5} h={9} />
          {[0, 1, 2, 3].map((k) => (
            <Port key={k} x={5.5 + k * 6.5} y={6} />
          ))}
          <g stroke="rgba(0,0,0,0.55)" strokeWidth={1}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${6 + k * 3.4} 17.5 V21`} />
            ))}
          </g>
        </Face>
        <Face plane="right" at={[x + N * 2, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={h - 5} />
          <Led u={u} x={6} y={7} color={PROFIT} dur={1.9} />
          <Led u={u} x={10.5} y={7} color="#ffffff" delay={0.6} dur={2.7} />
          <Screw x={N * 2 - 5} y={h - 5} />
        </Face>
      </Prism>
      <Prism u={u} x={x + 4} y={y + 4} z={h} w={N * 2 - 8} d={N * 2 - 8} h={2} tone="lit" />
    </g>
  );
}

/** Outbound event stream: stacked log entries lighting up as they're appended. */
function EventsNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const x = cx - N;
  const y = cy - N;
  return (
    <g>
      <Prism u={u} x={x - 2} y={y - 2} w={N * 2 + 4} d={N * 2 + 4} h={4} />
      {[0, 1, 2, 3].map((k) => {
        const z = 5 + k * 6.5;
        return (
          <Prism
            key={k}
            u={u}
            x={x}
            y={y}
            z={z}
            w={N * 2}
            d={N * 2}
            h={5}
            tone={k === 3 ? 'lit' : 'default'}
          >
            <path
              d={pathOf([
                [x + 4, cy + N, z + 2.5],
                [x + 14 + ((k * 7) % 12), cy + N, z + 2.5],
              ])}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={0.9}
              strokeLinecap="round"
            />
            <path
              d={pathOf([
                [x + N * 2, cy + N - 4, z + 2.5],
                [x + N * 2, cy + N - 9, z + 2.5],
              ])}
              stroke={VIOLET}
              strokeWidth={1.2}
              strokeLinecap="round"
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--delay': `${k * 0.6}s`, '--dur': '2.4s' } as CSSVars}
            />
          </Prism>
        );
      })}
    </g>
  );
}

/** Convex: transactional store for balances + open positions (reloaded on boot). */
function StateNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const r = N + 1;
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const z = k * 10;
        const [lx, ly] = iso(cx + r * 0.62, cy + r * 0.62, z + 4.5);
        return (
          <Cylinder key={k} u={u} x={cx} y={cy} z={z} r={r} h={8.5} shadow={k === 0}>
            <circle
              cx={lx}
              cy={ly}
              r={3.5}
              fill={k === 2 ? PROFIT : '#ffffff'}
              opacity={0.1}
              filter={`url(#${u}-tight)`}
            />
            <circle
              cx={lx}
              cy={ly}
              r={1}
              fill={k === 2 ? PROFIT : '#ffffff'}
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--delay': `${k * 0.9}s`, '--dur': '3.4s' } as CSSVars}
            />
          </Cylinder>
        );
      })}
    </g>
  );
}
