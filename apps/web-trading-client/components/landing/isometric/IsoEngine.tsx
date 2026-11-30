import { type ReactElement, useId } from 'react';

import { ApiNode } from './engine/ApiNode';
import { EventsNode } from './engine/EventsNode';
import { FeedNode } from './engine/FeedNode';
import {
  AMBER,
  between,
  chipW,
  Face,
  Led,
  N,
  onFloor,
  Port,
  Rail,
  Screw,
  Seam,
} from './engine/hardware';
import { StateNode } from './engine/StateNode';
import { Chip, type CSSVars, Floor, IsoSvg, Packet, Prism, PROFIT, VIOLET } from './IsoKit';
import { cleanId, iso, pathOf, type Vec2, type Vec3 } from './isometric';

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
