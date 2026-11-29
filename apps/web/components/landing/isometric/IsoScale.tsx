import { type ReactElement, type ReactNode, useId } from 'react';

import { Chip, type CSSVars, Cylinder, Floor, IsoSvg, Prism, PROFIT, VIOLET } from './IsoKit';
import { cleanId, iso, isoEllipse, planeMatrix, type Vec2 } from './isometric';

const ARM = 64; // pivot → pan hook distance along x
const DROP = 44; // hook → pan rim
const PAN_R = 21;
const TILT = 3; // degrees
// Vertical travel of each hook for a ±TILT rotation (screen space).
const BOB = Math.round(iso(ARM, 0, 0)[0] * Math.sin((TILT * Math.PI) / 180) * 10) / 10;
const DUR = '7s';
const CHAIN = 'rgba(212,212,220,0.55)';

/** Gradients for the polished steel parts (scoped to the illustration id). */
function ScaleDefs({ u }: { u: string }): ReactElement {
  return (
    <defs>
      {/* pan bowl: key light on the left, specular band, dark core, bounce on the right */}
      <linearGradient id={`${u}-sc-bowl`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5a5a64" />
        <stop offset="0.18" stopColor="#b4b4be" />
        <stop offset="0.34" stopColor="#6a6a74" />
        <stop offset="0.72" stopColor="#2a2a31" />
        <stop offset="0.94" stopColor="#141418" />
        <stop offset="1" stopColor="#3a3a42" />
      </linearGradient>
      {/* inside of the dish: far wall catches the light, centre pools dark */}
      <radialGradient id={`${u}-sc-dish`} cx="0.55" cy="0.65" r="0.75">
        <stop offset="0" stopColor="#141418" />
        <stop offset="0.6" stopColor="#24242b" />
        <stop offset="1" stopColor="#5a5a65" />
      </radialGradient>
      <linearGradient id={`${u}-sc-rim`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e4e4e7" />
        <stop offset="0.5" stopColor="#8a8a95" />
        <stop offset="1" stopColor="#3a3a42" />
      </linearGradient>
      <linearGradient id={`${u}-sc-beam`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#a8a8b2" />
        <stop offset="0.5" stopColor="#6e6e79" />
        <stop offset="1" stopColor="#4a4a53" />
      </linearGradient>
    </defs>
  );
}

/** One hanging pan (chains + dish) relative to the pivot. */
function Pan({
  u,
  side,
  children,
}: {
  u: string;
  side: 1 | -1;
  children?: ReactNode;
}): ReactElement {
  const cx = side * ARM;
  const hook: Vec2 = iso(cx, 0, 0);
  const rimZ = -DROP;
  const rim = (deg: number): Vec2 => {
    const a = (deg * Math.PI) / 180;
    return iso(cx + PAN_R * Math.cos(a), PAN_R * Math.sin(a), rimZ);
  };
  const back = rim(225);
  const fl = rim(105);
  const fr = rim(-15);
  const top = isoEllipse(cx, 0, rimZ, PAN_R);
  const inner = isoEllipse(cx, 0, rimZ, PAN_R - 1.6);
  const depth = 16;
  const bowl = `M${top.cx - top.rx} ${top.cy} A${top.rx} ${top.ry} 0 0 0 ${top.cx + top.rx} ${top.cy} C${top.cx + top.rx * 0.8} ${top.cy + depth + top.ry * 0.6} ${top.cx - top.rx * 0.8} ${top.cy + depth + top.ry * 0.6} ${top.cx - top.rx} ${top.cy} Z`;
  const streak = `M${top.cx - top.rx * 0.78} ${top.cy + 3} Q${top.cx - top.rx * 0.62} ${top.cy + depth * 0.75} ${top.cx - top.rx * 0.22} ${top.cy + depth * 0.95}`;
  return (
    <g className="iso-bob" style={{ '--bob': `${side * BOB}px`, '--dur': DUR } as CSSVars}>
      <line
        x1={hook[0]}
        y1={hook[1]}
        x2={back[0]}
        y2={back[1]}
        stroke={CHAIN}
        strokeWidth={0.8}
        strokeDasharray="1.4 0.9"
        opacity={0.6}
      />
      {/* bowl */}
      <path d={bowl} fill={`url(#${u}-sc-bowl)`} />
      <path
        d={streak}
        stroke="#fff"
        strokeOpacity={0.35}
        strokeWidth={0.8}
        strokeLinecap="round"
        fill="none"
      />
      {/* rolled rim + dish interior */}
      <ellipse cx={top.cx} cy={top.cy} rx={top.rx} ry={top.ry} fill={`url(#${u}-sc-rim)`} />
      <ellipse
        cx={inner.cx}
        cy={inner.cy + 0.3}
        rx={inner.rx}
        ry={inner.ry}
        fill={`url(#${u}-sc-dish)`}
      />
      <path
        d={`M${top.cx - top.rx} ${top.cy} A${top.rx} ${top.ry} 0 0 0 ${top.cx + top.rx} ${top.cy}`}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={0.6}
        fill="none"
      />
      {children}
      <line
        x1={hook[0]}
        y1={hook[1]}
        x2={fl[0]}
        y2={fl[1]}
        stroke={CHAIN}
        strokeWidth={0.8}
        strokeDasharray="1.4 0.9"
      />
      <line
        x1={hook[0]}
        y1={hook[1]}
        x2={fr[0]}
        y2={fr[1]}
        stroke={CHAIN}
        strokeWidth={0.8}
        strokeDasharray="1.4 0.9"
      />
      {/* hook ring */}
      <circle
        cx={hook[0]}
        cy={hook[1] + 1.5}
        r={2.2}
        stroke="#a1a1aa"
        strokeWidth={1}
        fill="none"
      />
      <circle cx={hook[0] - 0.6} cy={hook[1] + 0.6} r={0.6} fill="#fff" opacity={0.8} />
    </g>
  );
}

/** Coin with a milled edge (thin vertical ridges on the front half). */
function Coin({ u, x, y, z }: { u: string; x: number; y: number; z: number }): ReactElement {
  const r = 8.5;
  const h = 2.6;
  return (
    <Cylinder u={u} x={x} y={y} z={z} r={r} h={h} topFill={`url(#${u}-top-lit)`}>
      {[60, 75, 90, 105, 120, 0, 15, 30, 45].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const p = iso(x + r * Math.cos(a), y + r * Math.sin(a), z + 0.4);
        return (
          <line
            key={deg}
            x1={p[0]}
            y1={p[1]}
            x2={p[0]}
            y2={p[1] - h + 0.8}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={0.5}
          />
        );
      })}
    </Cylinder>
  );
}

/**
 * Balance scale drawn around the world origin (ground at z=0).
 * Exported so the Offerings card can reuse it at a different framing.
 */
export function ScaleGroup({ u, pole = 100 }: { u: string; pole?: number }): ReactElement {
  const pivotZ = 16 + pole;
  const P = iso(0, 0, pivotZ);
  const shadowL = isoEllipse(-ARM + 26, 10, 0, PAN_R);
  const shadowR = isoEllipse(ARM + 26, 10, 0, PAN_R);
  const beam = (from: number, to: number): ReactElement => (
    <g transform={`translate(${P[0]} ${P[1]})`}>
      <g className="iso-tilt" style={{ '--tilt': `${TILT}deg`, '--dur': DUR } as CSSVars}>
        <Prism
          u={u}
          x={from}
          y={-2.5}
          z={-2.5}
          w={to - from}
          d={5}
          h={5}
          topFill={`url(#${u}-sc-beam)`}
        />
      </g>
    </g>
  );
  return (
    <g>
      <ScaleDefs u={u} />
      {/* faint, soft shadows of the hanging pans */}
      {[shadowL, shadowR].map((s, i) => (
        <ellipse
          key={i}
          cx={s.cx}
          cy={s.cy}
          rx={s.rx}
          ry={s.ry}
          fill="#000"
          opacity={0.28}
          filter={`url(#${u}-soft)`}
        />
      ))}

      {/* weighted base, collar and column */}
      <Cylinder u={u} x={0} y={0} z={0} r={40} h={7} />
      <Cylinder u={u} x={0} y={0} z={7} r={26} h={5} topFill={`url(#${u}-top-lit)`} />
      <Cylinder u={u} x={0} y={0} z={12} r={7} h={4} topFill={`url(#${u}-top-lit)`} />

      {/* back half: left pan + rear beam */}
      <g transform={`translate(${P[0]} ${P[1]})`}>
        <Pan u={u} side={-1}>
          <Coin u={u} x={-ARM} y={0} z={-DROP + 0.5} />
          <g transform={planeMatrix('top', [-ARM, 0, -DROP + 3.1])}>
            <text
              x={0}
              y={3.4}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={600}
              fill="#18181b"
              fillOpacity={0.75}
              fontFamily="ui-sans-serif, system-ui"
              transform="rotate(-45)"
            >
              %
            </text>
          </g>
        </Pan>
      </g>
      {beam(-ARM - 5, -3)}

      <Cylinder u={u} x={0} y={0} z={16} r={3.4} h={pole - 4} />

      {beam(3, ARM + 5)}
      {/* pivot housing + indicator needle that rides with the beam */}
      <Cylinder u={u} x={0} y={0} z={pivotZ - 5} r={6} h={9} topFill={`url(#${u}-top-lit)`} />
      <g transform={`translate(${P[0]} ${P[1]})`}>
        <g className="iso-tilt" style={{ '--tilt': `${TILT}deg`, '--dur': DUR } as CSSVars}>
          <line
            x1={0}
            y1={-6}
            x2={0}
            y2={-24}
            stroke="#d4d4d8"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          <circle cx={0} cy={-24} r={1.3} fill={VIOLET} filter={`url(#${u}-bloom)`} />
        </g>
      </g>
      <circle cx={P[0] - 1.5} cy={P[1] - 5.2} r={0.8} fill="#fff" opacity={0.8} />

      {/* front half: right pan with a stack of coins */}
      <g transform={`translate(${P[0]} ${P[1]})`}>
        <Pan u={u} side={1}>
          {[0, 1, 2, 3].map((i) => (
            <Coin
              key={i}
              u={u}
              x={ARM - 2 + (i % 2) * 1.2}
              y={(i % 2) * 0.8}
              z={-DROP + 0.5 + i * 2.8}
            />
          ))}
        </Pan>
      </g>
    </g>
  );
}

/** 1:100 leverage & margin — a balance quietly tilting between margin and exposure. */
export function IsoScale({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  return (
    <IsoSvg u={u} viewBox="-170 -134 340 190" className={className}>
      <Floor u={u} size={100} step={0} />
      <ScaleGroup u={u} pole={70} />
      <Chip u={u} at={[54, -116]} className="iso-float" style={{ '--lift': '-3px', '--dur': '7s' }}>
        1 : 100
      </Chip>
      <Chip
        u={u}
        at={[-124, -62]}
        accent={VIOLET}
        className="iso-float"
        style={{ '--delay': '1.4s', '--lift': '-3px', '--dur': '7s' }}
      >
        margin
      </Chip>
      <Chip
        u={u}
        at={[124, -4]}
        accent={PROFIT}
        className="iso-float"
        style={{ '--delay': '2.6s', '--lift': '-3px', '--dur': '7s' }}
      >
        exposure
      </Chip>
    </IsoSvg>
  );
}
