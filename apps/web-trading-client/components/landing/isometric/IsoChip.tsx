import type { Layout } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoChip';
import { type ReactElement, useId } from 'react';

import { CastShadow, Chip, type CSSVars, Floor, IsoSvg, Prism, PROFIT, VIOLET } from './IsoKit';
import {
  cleanId,
  iso,
  isoEllipse,
  pathOf,
  planeMatrix,
  prism,
  type PrismSpec,
  pts,
  type Vec2,
  type Vec3,
} from './isometric';

/* ------------------------------------------------------------------
 * Secure auth: a QFP security chip soldered to a PCB section, with an
 * integrated heat spreader (IHS) and a machined padlock hovering over it.
 * Colour is only used where something is emissive: signal pulses on the
 * traces, the status LED and the lock's armed indicator.
 * ------------------------------------------------------------------ */

const BOARD = 62; // PCB half-size
const BOARD_H = 5;
const PKG = 34; // package substrate half-size
const PKG_Z = BOARD_H;
const PKG_H = 3;
const IHS = 26; // heat-spreader half-size
const IHS_Z = PKG_Z + PKG_H;
const IHS_H = 5;
const IHS_TOP = IHS_Z + IHS_H;
const LEAD_LEN = 6;
const PINS = [-24, -16, -8, 0, 8, 16, 24];

/* ------------------------------ traces ------------------------------ */

function traces(): Vec3[][] {
  const z = BOARD_H;
  const out: Vec3[][] = [];
  const edge = PKG + LEAD_LEN;
  const lim = BOARD - 7;
  PINS.forEach((p, i) => {
    const run = 5 + ((i * 7) % 11);
    const s = i < 3 ? -1 : i > 3 ? 1 : 0;
    const k = Math.abs(i - 3) * 5;
    // front-left side (+y)
    out.push([
      [p, edge, z],
      [p, edge + run, z],
      [p + s * k, edge + run + k, z],
      [p + s * k, lim, z],
    ]);
    // front-right side (+x)
    out.push([
      [edge, p, z],
      [edge + run + 2, p, z],
      [edge + run + 2 + k, p + s * k, z],
      [lim, p + s * k, z],
    ]);
    // back sides: short stubs to vias
    out.push([
      [p, -edge, z],
      [p, -edge - 6 - ((i * 5) % 9), z],
    ]);
    out.push([
      [-edge, p, z],
      [-edge - 6 - ((i * 3) % 10), p, z],
    ]);
  });
  return out.map((t) =>
    t.map(
      ([x, y, zz]): Vec3 => [
        Math.max(-lim, Math.min(lim, x)),
        Math.max(-lim, Math.min(lim, y)),
        zz,
      ],
    ),
  );
}

const TRACES = traces();
const LIT = TRACES.filter((_, i) => i % 4 !== 2 && i % 4 !== 3).filter((_, i) => i % 3 !== 1);

/* --------------------------- small parts --------------------------- */

const line = (a: Vec2, b: Vec2): { x1: number; y1: number; x2: number; y2: number } => ({
  x1: a[0],
  y1: a[1],
  x2: b[0],
  y2: b[1],
});

/** Box with explicit face fills (for metals that differ from the kit greys). */
function Box({
  spec,
  top,
  left,
  right,
  spec2 = 0.45,
}: {
  spec: PrismSpec;
  top: string;
  left: string;
  right: string;
  spec2?: number;
}): ReactElement {
  const f = prism(spec);
  const { x, y, z = 0, w, d, h } = spec;
  return (
    <g>
      <polygon points={f.left} fill={left} />
      <polygon points={f.right} fill={right} />
      <polygon points={f.top} fill={top} />
      <polyline
        points={pts([x, y + d, z + h], [x, y, z + h], [x + w, y, z + h])}
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={0.5}
        fill="none"
      />
      <polyline
        points={pts([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y, z + h])}
        stroke={`rgba(255,255,255,${spec2})`}
        strokeWidth={0.7}
        strokeLinejoin="round"
        fill="none"
      />
      <line
        {...line(iso(x + w, y + d, z + h), iso(x + w, y + d, z))}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={0.5}
      />
    </g>
  );
}

/** 0402-style SMD capacitor: tinned end caps + ceramic body. */
function Cap({
  u,
  x,
  y,
  along,
}: {
  u: string;
  x: number;
  y: number;
  along: 'x' | 'y';
}): ReactElement {
  const z = BOARD_H;
  const L = 7;
  const W = 3.4;
  const H = 2.4;
  const cap = 1.6;
  const parts: PrismSpec[] =
    along === 'x'
      ? [
          { x, y, z, w: cap, d: W, h: H },
          { x: x + cap, y, z, w: L - cap * 2, d: W, h: H - 0.2 },
          { x: x + L - cap, y, z, w: cap, d: W, h: H },
        ]
      : [
          { x, y, z, w: W, d: cap, h: H },
          { x, y: y + cap, z, w: W, d: L - cap * 2, h: H - 0.2 },
          { x, y: y + L - cap, z, w: W, d: cap, h: H },
        ];
  return (
    <g>
      <CastShadow
        u={u}
        x={x}
        y={y}
        z={z}
        w={along === 'x' ? L : W}
        d={along === 'x' ? W : L}
        h={H}
        opacity={0.8}
      />
      {parts.map((p, i) =>
        i === 1 ? (
          <Box key={i} spec={p} top="#5b4a3a" left="#3b2f25" right="#251d17" spec2={0.25} />
        ) : (
          <Box key={i} spec={p} top={`url(#${u}-tin)`} left="#6b6b75" right="#3a3a42" spec2={0.6} />
        ),
      )}
    </g>
  );
}

const CHIPS: Record<Layout, { session: Vec2; oauth: Vec2; pin: Vec2 }> = {
  tall: { session: [-62, -216], oauth: [80, -180], pin: [-94, -140] },
  wide: { session: [-136, -100], oauth: [146, -64], pin: [-150, -40] },
};

function Defs({ u }: { u: string }): ReactElement {
  return (
    <>
      <linearGradient id={`${u}-pcb`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#24252d" />
        <stop offset="0.55" stopColor="#1a1b21" />
        <stop offset="1" stopColor="#121317" />
      </linearGradient>
      <linearGradient id={`${u}-sub`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1f2a24" />
        <stop offset="1" stopColor="#141a17" />
      </linearGradient>
      {/* brushed heat spreader */}
      <linearGradient id={`${u}-ihs`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#a1a1ac" />
        <stop offset="0.35" stopColor="#7c7c88" />
        <stop offset="0.62" stopColor="#8e8e99" />
        <stop offset="1" stopColor="#585862" />
      </linearGradient>
      <linearGradient id={`${u}-ihs-bevel`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c4c4cc" />
        <stop offset="1" stopColor="#4a4a53" />
      </linearGradient>
      <linearGradient id={`${u}-ihs-side-l`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6e6e79" />
        <stop offset="1" stopColor="#3a3a42" />
      </linearGradient>
      <linearGradient id={`${u}-ihs-side-r`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3d3d45" />
        <stop offset="1" stopColor="#202026" />
      </linearGradient>
      <linearGradient id={`${u}-tin`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d4d4d8" />
        <stop offset="1" stopColor="#8a8a94" />
      </linearGradient>
      {/* padlock: machined aluminium */}
      <linearGradient id={`${u}-lk-top`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#a6a6b0" />
        <stop offset="1" stopColor="#6a6a75" />
      </linearGradient>
      <linearGradient id={`${u}-lk-left`} x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor="#6c6c77" />
        <stop offset="0.55" stopColor="#4a4a54" />
        <stop offset="1" stopColor="#2b2b32" />
      </linearGradient>
      <linearGradient id={`${u}-lk-right`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#34343c" />
        <stop offset="1" stopColor="#141418" />
      </linearGradient>
      <linearGradient id={`${u}-shackle`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b8b8c2" />
        <stop offset="0.3" stopColor="#ececf0" />
        <stop offset="0.65" stopColor="#7a7a85" />
        <stop offset="1" stopColor="#3f3f47" />
      </linearGradient>
    </>
  );
}

function Scene({ u }: { u: string }): ReactElement {
  const lockZ = 40;
  const body = { x: -19, y: -8, z: lockZ, w: 38, d: 16, h: 30 };
  const bodyTop = body.z + body.h;
  const lead = `url(#${u}-tin)`;
  const holes: Vec3[] = [
    [-BOARD + 7, -BOARD + 7, BOARD_H],
    [BOARD - 7, -BOARD + 7, BOARD_H],
    [-BOARD + 7, BOARD - 7, BOARD_H],
    [BOARD - 7, BOARD - 7, BOARD_H],
  ];
  const led = { x: -PKG - 18, y: PKG + 10 };
  const ledTop = iso(led.x + 2, led.y + 1.5, BOARD_H + 2);
  const lockShadow = iso(6, 4, IHS_TOP);

  return (
    <g transform="scale(1.3)">
      <Floor u={u} size={110} step={0} />

      {/* PCB section */}
      <Prism
        u={u}
        x={-BOARD}
        y={-BOARD}
        w={BOARD * 2}
        d={BOARD * 2}
        h={BOARD_H}
        topFill={`url(#${u}-pcb)`}
      />

      {/* silkscreen + copper on the board top */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polygon
          points={pts(
            [-PKG - 9, -PKG - 9, BOARD_H],
            [PKG + 9, -PKG - 9, BOARD_H],
            [PKG + 9, PKG + 9, BOARD_H],
            [-PKG - 9, PKG + 9, BOARD_H],
          )}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={0.5}
          strokeDasharray="6 3"
        />
        {TRACES.map((t, i) => (
          <path key={i} d={pathOf(t)} stroke="rgba(255,255,255,0.085)" strokeWidth={1.1} />
        ))}
        {TRACES.map((t, i) => {
          const end = t[t.length - 1] ?? [0, 0, 0];
          const via = isoEllipse(end[0], end[1], end[2], 1.8);
          return (
            <ellipse
              key={i}
              cx={via.cx}
              cy={via.cy}
              rx={via.rx}
              ry={via.ry}
              stroke="rgba(212,212,216,0.35)"
              strokeWidth={0.7}
              fill="#0b0b0e"
            />
          );
        })}
        {holes.map((h, i) => {
          const ring = isoEllipse(h[0], h[1], h[2], 4.2);
          const hole = isoEllipse(h[0], h[1], h[2], 2.4);
          return (
            <g key={i}>
              <ellipse
                cx={ring.cx}
                cy={ring.cy}
                rx={ring.rx}
                ry={ring.ry}
                fill="#3f3f47"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={0.5}
              />
              <ellipse cx={hole.cx} cy={hole.cy} rx={hole.rx} ry={hole.ry} fill="#050506" />
            </g>
          );
        })}
        {/* signal pulses: tight, emissive, no wash */}
        {LIT.map((t, i) => (
          <path
            key={i}
            d={pathOf(t)}
            pathLength={100}
            stroke={i % 3 === 0 ? '#ffffff' : VIOLET}
            strokeWidth={1.2}
            className="iso-comet"
            filter={`url(#${u}-bloom)`}
            style={
              {
                '--seg': 18,
                '--gap': 110,
                '--dur': `${2.8 + (i % 4) * 0.6}s`,
                '--delay': `${-i * 0.7}s`,
              } as CSSVars
            }
          />
        ))}
      </g>
      <g
        transform={planeMatrix('top', [-PKG - 8, PKG + 12, BOARD_H])}
        fontFamily="ui-monospace, monospace"
        fill="rgba(255,255,255,0.28)"
        fontSize={4.5}
      >
        <text x={0} y={0} letterSpacing={0.4}>
          U1
        </text>
      </g>

      {/* passives + status LED */}
      <Cap u={u} x={PKG + 12} y={-PKG - 14} along="x" />
      <Cap u={u} x={PKG + 12} y={-PKG - 6} along="x" />
      <Cap u={u} x={-PKG - 16} y={-PKG + 4} along="y" />
      <Cap u={u} x={PKG + 20} y={PKG + 12} along="y" />
      <Cap u={u} x={-12} y={PKG + 20} along="x" />
      <Prism u={u} x={led.x} y={led.y} z={BOARD_H} w={4} d={3} h={1.6} shadow topFill="#0f2a20" />
      <circle
        cx={ledTop[0]}
        cy={ledTop[1]}
        r={1.3}
        fill={PROFIT}
        filter={`url(#${u}-bloom)`}
        className="iso-pulse"
        style={{ '--lo': 0.55, '--dur': '3.2s' } as CSSVars}
      />

      {/* back leads (behind the package) */}
      {PINS.map((p) => (
        <g key={p}>
          <Box
            spec={{ x: p - 1.3, y: -PKG - LEAD_LEN, z: BOARD_H, w: 2.6, d: LEAD_LEN, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.2}
          />
          <Box
            spec={{ x: -PKG - LEAD_LEN, y: p - 1.3, z: BOARD_H, w: LEAD_LEN, d: 2.6, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.2}
          />
        </g>
      ))}

      {/* package substrate */}
      <Prism
        u={u}
        x={-PKG}
        y={-PKG}
        z={PKG_Z}
        w={PKG * 2}
        d={PKG * 2}
        h={PKG_H}
        topFill={`url(#${u}-sub)`}
        shadow
      />
      {/* pin-1 marker */}
      {(() => {
        const m = isoEllipse(-PKG + 4, -PKG + 4, PKG_Z + PKG_H, 1.4);
        return <ellipse cx={m.cx} cy={m.cy} rx={m.rx} ry={m.ry} fill="rgba(255,255,255,0.35)" />;
      })()}

      {/* integrated heat spreader with a machined chamfer */}
      <CastShadow
        u={u}
        x={-IHS}
        y={-IHS}
        z={IHS_Z}
        w={IHS * 2}
        d={IHS * 2}
        h={IHS_H}
        opacity={0.7}
      />
      <Box
        spec={{ x: -IHS, y: -IHS, z: IHS_Z, w: IHS * 2, d: IHS * 2, h: IHS_H }}
        top={`url(#${u}-ihs-bevel)`}
        left={`url(#${u}-ihs-side-l)`}
        right={`url(#${u}-ihs-side-r)`}
        spec2={0.7}
      />
      <polygon
        points={pts(
          [-IHS + 2.5, -IHS + 2.5, IHS_TOP],
          [IHS - 2.5, -IHS + 2.5, IHS_TOP],
          [IHS - 2.5, IHS - 2.5, IHS_TOP],
          [-IHS + 2.5, IHS - 2.5, IHS_TOP],
        )}
        fill={`url(#${u}-ihs)`}
      />
      {/* brushed-metal streaks */}
      <g stroke="#fff" strokeWidth={0.4}>
        {[-14, -6, 3, 11, 18].map((o, i) => (
          <polyline
            key={o}
            points={pts([-IHS + 3, o, IHS_TOP], [IHS - 3, o, IHS_TOP])}
            opacity={0.04 + (i % 2) * 0.03}
          />
        ))}
      </g>
      <polyline
        points={pts(
          [-IHS + 2.5, IHS - 2.5, IHS_TOP],
          [-IHS + 2.5, -IHS + 2.5, IHS_TOP],
          [IHS - 2.5, -IHS + 2.5, IHS_TOP],
        )}
        stroke="rgba(0,0,0,0.25)"
        strokeWidth={0.6}
        fill="none"
      />
      {/* lock shadow falling on the lid */}
      <ellipse
        cx={lockShadow[0]}
        cy={lockShadow[1]}
        rx={30}
        ry={13}
        fill="#000"
        opacity={0.42}
        filter={`url(#${u}-soft)`}
      />
      <g
        transform={planeMatrix('top', [-IHS + 5, -IHS + 5, IHS_TOP])}
        fontFamily="ui-monospace, monospace"
        fill="rgba(24,24,27,0.55)"
      >
        <text x={0} y={7} fontSize={6} fontWeight={700} letterSpacing={0.8}>
          AUTH-01
        </text>
        <text x={0} y={41} fontSize={3.6} letterSpacing={0.4}>
          OAUTH · PIN · TLS
        </text>
      </g>

      {/* front leads */}
      {PINS.map((p) => (
        <g key={p}>
          <Box
            spec={{ x: p - 1.3, y: PKG, z: BOARD_H, w: 2.6, d: LEAD_LEN, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.5}
          />
          <Box
            spec={{ x: PKG, y: p - 1.3, z: BOARD_H, w: LEAD_LEN, d: 2.6, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.5}
          />
        </g>
      ))}

      {/* hovering padlock */}
      <g className="iso-float" style={{ '--lift': '-5px', '--dur': '6s' } as CSSVars}>
        {/* shackle: a polished tube in the plane through the body's centre */}
        <g
          transform={planeMatrix('left', [body.x, 0, bodyTop + 22])}
          fill="none"
          strokeLinecap="round"
        >
          <path d="M7 26 V13 A12 12 0 0 1 31 13 V26" stroke="#141418" strokeWidth={7.4} />
          <path
            d="M7 26 V13 A12 12 0 0 1 31 13 V26"
            stroke={`url(#${u}-shackle)`}
            strokeWidth={5.4}
          />
          <path
            d="M5.9 24 V13 A13.1 13.1 0 0 1 22 2.2"
            stroke="#fff"
            strokeOpacity={0.55}
            strokeWidth={0.8}
          />
        </g>
        <Box
          spec={body}
          top={`url(#${u}-lk-top)`}
          left={`url(#${u}-lk-left)`}
          right={`url(#${u}-lk-right)`}
          spec2={0.75}
        />
        {/* specular streak + keyhole on the front-left face */}
        <g transform={planeMatrix('left', [body.x, body.y + body.d, bodyTop])}>
          <rect x={4} y={1} width={3} height={28} fill="#fff" opacity={0.08} />
          <rect x={2} y={0.6} width={body.w - 4} height={0.8} fill="#fff" opacity={0.12} />
          <circle cx={19} cy={12} r={3.6} fill="#0a0a0c" />
          <path d="M17.4 13.6 H20.6 L21.4 22 H16.6 Z" fill="#0a0a0c" />
          <circle
            cx={19}
            cy={12}
            r={3.6}
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth={0.5}
          />
          <circle cx={19} cy={6} r={1} fill={PROFIT} filter={`url(#${u}-bloom)`} />
        </g>
      </g>
    </g>
  );
}

function ChipLabels({ u, layout }: { u: string; layout: Layout }): ReactElement {
  const c = CHIPS[layout];
  return (
    <>
      <Chip
        u={u}
        at={c.session}
        accent={PROFIT}
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s', '--delay': '0.6s' }}
      >
        session · httpOnly
      </Chip>
      <Chip
        u={u}
        at={c.oauth}
        accent="#e4e4e7"
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s', '--delay': '1.8s' }}
      >
        Google OAuth
      </Chip>
      <Chip
        u={u}
        at={c.pin}
        accent={VIOLET}
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s', '--delay': '3s' }}
      >
        PIN ••••
      </Chip>
    </>
  );
}

/** Secure auth — a padlock hovering over a security chip with live traces. */
export function IsoChip({ className }: { className?: string }): ReactElement {
  const a = cleanId(useId());
  const b = cleanId(useId());
  const base = className ?? 'h-full w-full';
  return (
    <>
      <IsoSvg
        u={a}
        viewBox="-150 -238 300 400"
        className={`${base} hidden lg:block`}
        extraDefs={<Defs u={a} />}
      >
        <Scene u={a} />
        <ChipLabels u={a} layout="tall" />
      </IsoSvg>
      <IsoSvg
        u={b}
        viewBox="-218 -128 436 226"
        className={`${base} lg:hidden`}
        extraDefs={<Defs u={b} />}
      >
        <Scene u={b} />
        <ChipLabels u={b} layout="wide" />
      </IsoSvg>
    </>
  );
}
