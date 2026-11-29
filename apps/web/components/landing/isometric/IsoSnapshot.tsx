import { type ReactElement, useId } from 'react';

import { Chip, type CSSVars, Cylinder, Floor, IsoSvg, PROFIT, VIOLET } from './IsoKit';
import { cleanId, iso, isoEllipse, planeMatrix, type Vec2 } from './isometric';

/* ------------------------------------------------------------------
 * Crash-safe state: a stack of state drives (the Convex store, written in
 * one serializable transaction per open/close) with seams, vents and
 * activity LEDs, wrapped by the boot-time `engine.loadState` reload loop. The ring is split at its
 * centre line so its far half is drawn before the stack and its near half
 * after — it genuinely passes behind and in front of the drives.
 * ------------------------------------------------------------------ */

const R = 44;
const TIER_H = 17;
const GAP = 4;
const TIERS = [0, 1, 2];
const TOP_Z = TIERS.length * (TIER_H + GAP) - GAP;
const RING_Z = 27;
const RING_R = 66;

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Screen point on a cylinder wall at azimuth `deg` (45° faces the camera). */
const wall = (deg: number, z: number, r = R): Vec2 => {
  const a = (deg * Math.PI) / 180;
  return iso(r * Math.cos(a), r * Math.sin(a), z);
};

/** Front arc of a horizontal circle (the visible half of a groove). */
function frontArc(z: number, r: number): string {
  const e = isoEllipse(0, 0, z, r);
  return `M${r2(e.cx - e.rx)} ${e.cy} A${e.rx} ${e.ry} 0 0 0 ${r2(e.cx + e.rx)} ${e.cy}`;
}

function Ring({ u }: { u: string }): ReactElement {
  const ticks = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);
  return (
    <g transform={planeMatrix('top', [0, 0, RING_Z])}>
      {/* rail: dark core with a thin lit edge */}
      <circle r={RING_R} stroke="#060608" strokeOpacity={0.9} strokeWidth={3.2} />
      <circle r={RING_R} stroke="rgba(255,255,255,0.16)" strokeWidth={1.4} />
      <circle r={RING_R - 0.9} stroke="rgba(255,255,255,0.22)" strokeWidth={0.4} />
      {/* commit marks: one per open / close transaction */}
      {ticks.map((a) => (
        <rect
          key={a}
          x={RING_R - 2.6}
          y={-0.5}
          width={5.2}
          height={1}
          fill="rgba(255,255,255,0.35)"
          transform={`rotate(${a})`}
        />
      ))}
      {/* state streaming back into the engine on boot */}
      <g className="iso-spin" style={{ '--dur': '9s' } as CSSVars}>
        <circle
          r={RING_R}
          stroke={VIOLET}
          strokeWidth={1.4}
          strokeDasharray={`34 ${Math.round(2 * Math.PI * RING_R)}`}
          strokeLinecap="round"
          opacity={0.85}
        />
        <circle
          cx={RING_R}
          cy={0}
          r={2.6}
          fill="#fff"
          filter={`url(#${u}-bloom)`}
          transform="rotate(30)"
        />
      </g>
    </g>
  );
}

function Tier({ u, t }: { u: string; t: number }): ReactElement {
  const z = t * (TIER_H + GAP);
  const top = t === TIERS.length - 1;
  const vents = [72, 80, 88, 96, 104, 112];
  const leds = [14, 22, 30];
  return (
    <Cylinder
      u={u}
      x={0}
      y={0}
      z={z}
      r={R}
      h={TIER_H}
      topFill={top ? `url(#${u}-top-lit)` : undefined}
    >
      {/* machined groove across the front */}
      <path d={frontArc(z + TIER_H * 0.32, R)} stroke="rgba(0,0,0,0.55)" strokeWidth={0.9} />
      <path
        d={frontArc(z + TIER_H * 0.32 - 0.8, R)}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={0.5}
      />
      {/* vent slots on the lit side */}
      {vents.map((a) => {
        const p = wall(a, z + 3.5);
        const q = wall(a, z + TIER_H * 0.32 + 2);
        return (
          <line
            key={a}
            x1={p[0]}
            y1={p[1]}
            x2={q[0]}
            y2={q[1]}
            stroke="rgba(0,0,0,0.5)"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        );
      })}
      {/* activity LEDs in a recessed strip */}
      {(() => {
        const a = wall(8, z + TIER_H * 0.66, R + 0.2);
        const b = wall(36, z + TIER_H * 0.66, R + 0.2);
        return (
          <line
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke="#050506"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        );
      })()}
      {leds.map((a, i) => {
        const p = wall(a, z + TIER_H * 0.66, R + 0.4);
        const on = i === 0;
        return (
          <circle
            key={a}
            cx={p[0]}
            cy={p[1]}
            r={0.95}
            fill={on ? PROFIT : '#e4e4e7'}
            filter={on ? `url(#${u}-bloom)` : undefined}
            className={on ? 'iso-pulse' : 'iso-blink'}
            style={
              {
                '--delay': `${t * 0.7 + i * 0.4}s`,
                '--dur': on ? '3s' : `${2.2 + i * 0.6}s`,
                '--lo': 0.5,
              } as CSSVars
            }
          />
        );
      })}
    </Cylinder>
  );
}

/** Crash-safe state — transactional state store with the engine's reload loop around it. */
export function IsoSnapshot({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const [, ringY] = iso(0, 0, RING_Z);

  return (
    <IsoSvg
      u={u}
      viewBox="-170 -122 340 190"
      className={className}
      extraDefs={
        <>
          <clipPath id={`${u}-back`}>
            <rect x={-400} y={-400} width={800} height={400 + ringY} />
          </clipPath>
          <clipPath id={`${u}-front`}>
            <rect x={-400} y={ringY} width={800} height={400} />
          </clipPath>
        </>
      }
    >
      <Floor u={u} size={110} step={0} />
      {/* ring shadow on the floor, below its rail */}
      <g transform={planeMatrix('top', [10, 4, 0])} opacity={0.5}>
        <circle r={RING_R} stroke="#000" strokeWidth={4} filter={`url(#${u}-soft)`} />
      </g>

      <g clipPath={`url(#${u}-back)`}>
        <Ring u={u} />
      </g>

      {TIERS.map((t) => (
        <g key={t}>
          {t > 0 ? (
            <Cylinder u={u} x={0} y={0} z={t * (TIER_H + GAP) - GAP} r={R - 4} h={GAP} />
          ) : null}
          <Tier u={u} t={t} />
        </g>
      ))}

      {/* etched "history" glyph on the top face: counter-clockwise arrow + clock hands */}
      <g
        transform={planeMatrix('top', [0, 0, TOP_Z])}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle r={25} stroke="rgba(0,0,0,0.4)" strokeWidth={1.2} />
        <circle
          r={25}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={0.5}
          transform="translate(-0.7 -0.7)"
        />
        <g transform="rotate(-45)" stroke="rgba(255,255,255,0.5)">
          <path d="M-12.1 -7 A14 14 0 1 1 -14 0.4" strokeWidth={1.8} />
          <path d="M-16.6 -8.6 L-12.1 -7 L-10.8 -11.6" strokeWidth={1.6} />
          <path d="M0 -7.5 V0 L5.2 3.6" strokeWidth={1.6} />
        </g>
      </g>

      <g clipPath={`url(#${u}-front)`}>
        <Ring u={u} />
      </g>

      <Chip
        u={u}
        at={[-112, -90]}
        accent={VIOLET}
        className="iso-float"
        style={{ '--delay': '1.6s', '--lift': '-3px', '--dur': '7s' }}
      >
        convex · tx
      </Chip>
      <Chip
        u={u}
        at={[94, -104]}
        accent={PROFIT}
        className="iso-float"
        style={{ '--lift': '-3px', '--dur': '7s' }}
      >
        {'loadState < 500ms'}
      </Chip>
    </IsoSvg>
  );
}
