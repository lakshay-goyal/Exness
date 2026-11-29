import type {
  Dot,
  Layout,
  LonLat,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoGlobe';
import { type ReactElement, useId } from 'react';

import { Chip, type CSSVars, Cylinder, Floor, IsoSvg, LOSS, PROFIT } from './IsoKit';
import { cleanId, COS30, iso, type Vec2, type Vec3 } from './isometric';

/* ------------------------------------------------------------------
 * A desk globe on a stand, drawn as a physical sphere:
 *  - opaque ocean shaded with an offset radial gradient, terminator and
 *    a faint bounce rim on the shadow side,
 *  - dot-matrix continents + graticule projected from real lat/lon and
 *    culled to the camera-facing hemisphere,
 *  - a half-meridian ring that correctly passes behind / in front of it.
 * ------------------------------------------------------------------ */

const R = 68; // sphere radius (world units)
const RR = R + 8; // meridian ring radius
const CZ = 118; // sphere centre height
const SR = R * Math.SQRT2 * COS30; // projected (screen) radius
const D2R = Math.PI / 180;
const INV_SQRT3 = 1 / Math.sqrt(3);
/**
 * World azimuth for a longitude. The iso frame is mirrored relative to a
 * right-handed globe, so east must run toward -azimuth; lon≈40°E faces the
 * camera (azimuth 45°).
 */
const AZ0 = 85;

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Unit normal for a lat/lon on the globe (world frame, axis = +z). */
function unit(lat: number, lon: number): Vec3 {
  const la = lat * D2R;
  const lo = (AZ0 - lon) * D2R;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}

/** How much a surface normal faces the camera (0 = limb, 1 = dead centre). */
const facing = (n: Vec3): number => (n[0] + n[1] + n[2]) * INV_SQRT3;

/** Screen point for a direction from the sphere centre at distance `s`. */
const proj = (n: Vec3, s = R): Vec2 => iso(n[0] * s, n[1] * s, CZ + n[2] * s);

const [GX, GY] = iso(0, 0, CZ);

/** Points hidden by the opaque sphere: behind it and inside its silhouette. */
function occluded(n: Vec3, s: number): boolean {
  if (facing(n) >= 0) return false;
  const [x, y] = proj(n, s);
  return Math.hypot(x - GX, y - GY) < SR - 0.5;
}

/** Turn a sampled polyline into SVG path runs, skipping hidden samples. */
function visibleRuns(samples: { p: Vec2; vis: boolean }[], closed: boolean): string {
  let list = samples;
  if (closed) {
    const k = samples.findIndex((s) => !s.vis);
    if (k === -1) {
      return `${samples.map((s, i) => `${i ? 'L' : 'M'}${r2(s.p[0])} ${r2(s.p[1])}`).join(' ')} Z`;
    }
    list = [...samples.slice(k), ...samples.slice(0, k + 1)];
  }
  const out: string[] = [];
  let open = false;
  for (const s of list) {
    if (s.vis) {
      out.push(`${open ? 'L' : 'M'}${r2(s.p[0])} ${r2(s.p[1])}`);
      open = true;
    } else {
      open = false;
    }
  }
  return out.join(' ');
}

// Coarse continent outlines (lon, lat). Plenty for a 4.5° dot matrix.
const LAND: readonly (readonly LonLat[])[] = [
  // North America
  [
    [-168, 66],
    [-140, 70],
    [-95, 72],
    [-80, 63],
    [-62, 56],
    [-53, 47],
    [-70, 43],
    [-76, 35],
    [-81, 25],
    [-97, 26],
    [-97, 18],
    [-87, 15],
    [-79, 8],
    [-105, 21],
    [-117, 32],
    [-124, 42],
    [-125, 50],
    [-140, 60],
    [-158, 57],
  ],
  // Greenland
  [
    [-52, 60],
    [-42, 60],
    [-21, 70],
    [-20, 80],
    [-60, 82],
    [-72, 78],
    [-56, 68],
  ],
  // South America
  [
    [-79, 8],
    [-60, 10],
    [-50, 0],
    [-35, -6],
    [-40, -22],
    [-48, -28],
    [-58, -38],
    [-66, -55],
    [-74, -50],
    [-72, -30],
    [-70, -18],
    [-81, -6],
  ],
  // Europe
  [
    [-10, 36],
    [-9, 44],
    [-2, 48],
    [-5, 58],
    [5, 62],
    [10, 71],
    [30, 71],
    [42, 67],
    [42, 45],
    [28, 41],
    [22, 37],
    [12, 44],
    [3, 43],
  ],
  // British Isles
  [
    [-6, 50],
    [2, 51],
    [-1, 56],
    [-5, 59],
    [-10, 54],
  ],
  // Africa
  [
    [-17, 15],
    [-17, 21],
    [-10, 30],
    [-5, 36],
    [10, 37],
    [32, 31],
    [34, 28],
    [43, 12],
    [51, 12],
    [40, -5],
    [40, -15],
    [33, -26],
    [20, -35],
    [15, -28],
    [12, -6],
    [9, 4],
    [-8, 5],
  ],
  // Madagascar
  [
    [44, -13],
    [50, -15],
    [47, -25],
    [43, -22],
  ],
  // Asia
  [
    [36, 37],
    [40, 45],
    [42, 67],
    [60, 70],
    [80, 73],
    [110, 77],
    [140, 72],
    [180, 68],
    [170, 60],
    [160, 55],
    [140, 50],
    [129, 38],
    [122, 30],
    [118, 22],
    [108, 20],
    [105, 9],
    [101, 2],
    [98, 15],
    [92, 21],
    [80, 15],
    [77, 8],
    [72, 20],
    [66, 25],
    [57, 26],
    [50, 30],
    [56, 24],
    [52, 17],
    [44, 13],
    [35, 30],
  ],
  // Arabian peninsula
  [
    [35, 30],
    [44, 13],
    [52, 17],
    [56, 24],
    [50, 30],
  ],
  // Japan
  [
    [130, 31],
    [136, 34],
    [141, 37],
    [142, 45],
    [139, 41],
    [133, 35],
  ],
  // Indonesia / Borneo
  [
    [95, 5],
    [106, -6],
    [116, -8],
    [119, -2],
    [118, 6],
    [110, 2],
    [100, -1],
  ],
  // Australia
  [
    [114, -22],
    [115, -34],
    [130, -32],
    [140, -38],
    [150, -37],
    [153, -28],
    [145, -15],
    [136, -12],
    [130, -12],
    [122, -17],
  ],
];

function inPoly(lon: number, lat: number, poly: readonly LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (!a || !b) continue;
    if (a[1] > lat !== b[1] > lat && lon < ((b[0] - a[0]) * (lat - a[1])) / (b[1] - a[1]) + a[0])
      inside = !inside;
  }
  return inside;
}

/** Camera-facing land dots, computed once at module load. */
const DOTS: Dot[] = (() => {
  const out: Dot[] = [];
  const step = 4.2;
  for (let lat = -58; lat <= 80; lat += step) {
    const lonStep = step / Math.max(Math.cos(lat * D2R), 0.2);
    for (let lon = -180; lon < 180; lon += lonStep) {
      if (!LAND.some((p) => inPoly(lon, lat, p))) continue;
      const n = unit(lat, lon);
      const f = facing(n);
      if (f < 0.04) continue;
      const [x, y] = proj(n);
      out.push({ x: r2(x), y: r2(y), r: r2(0.55 + 0.55 * f), o: r2(0.18 + 0.62 * f) });
    }
  }
  return out;
})();

/** Graticule: parallels every 30°, meridians every 30°, front half only. */
const GRATICULE: string = (() => {
  const parts: string[] = [];
  for (const lat of [-60, -30, 0, 30, 60]) {
    const s = [];
    for (let lon = -180; lon < 180; lon += 5) {
      const n = unit(lat, lon);
      s.push({ p: proj(n), vis: facing(n) > 0 });
    }
    parts.push(visibleRuns(s, true));
  }
  for (let lon = -180; lon < 180; lon += 30) {
    const s = [];
    for (let lat = -90; lat <= 90; lat += 5) {
      const n = unit(lat, lon);
      s.push({ p: proj(n), vis: facing(n) > 0 });
    }
    parts.push(visibleRuns(s, false));
  }
  return parts.filter(Boolean).join(' ');
})();

/* ------------------------- network arcs ------------------------- */

const HUBS: Record<string, LonLat> = {
  london: [-0.1, 51.5],
  frankfurt: [8.7, 50.1],
  dubai: [55.3, 25.2],
  mumbai: [72.8, 19],
  singapore: [103.8, 1.35],
  lagos: [3.4, 6.5],
};

/** Great-circle arc lifted off the surface; returns the visible path. */
function arc(from: LonLat, to: LonLat): { d: string; start: Vec2; end: Vec2 } {
  const a = unit(from[1], from[0]);
  const b = unit(to[1], to[0]);
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const om = Math.acos(Math.min(Math.max(dot, -1), 1));
  const lift = 0.1 + 0.18 * om;
  const s = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    const ka = Math.sin((1 - t) * om) / Math.sin(om);
    const kb = Math.sin(t * om) / Math.sin(om);
    const n: Vec3 = [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
    const dist = R * (1 + lift * Math.sin(Math.PI * t));
    s.push({ p: proj(n, dist), vis: !occluded(n, dist) });
  }
  return { d: visibleRuns(s, false), start: proj(a), end: proj(b) };
}

const ROUTES = [
  arc(HUBS.london ?? [0, 0], HUBS.dubai ?? [0, 0]),
  arc(HUBS.dubai ?? [0, 0], HUBS.singapore ?? [0, 0]),
  arc(HUBS.frankfurt ?? [0, 0], HUBS.mumbai ?? [0, 0]),
  arc(HUBS.lagos ?? [0, 0], HUBS.london ?? [0, 0]),
];

/* ------------------------- meridian ring ------------------------- */

const RING_AZ = -58 * D2R;
const RING_DIR: Vec3 = [Math.cos(RING_AZ), Math.sin(RING_AZ), 0];

function ringPoint(t: number): Vec3 {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [RING_DIR[0] * c, RING_DIR[1] * c, s];
}

const RING_ALL = (() => {
  const s = [];
  for (let i = 0; i <= 60; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / 60;
    s.push({ p: proj(ringPoint(t), RR), vis: true });
  }
  return visibleRuns(s, false);
})();

const RING_FRONT = (() => {
  const s = [];
  for (let i = 0; i <= 60; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / 60;
    const n = ringPoint(t);
    s.push({ p: proj(n, RR), vis: facing(n) > 0 });
  }
  return visibleRuns(s, false);
})();

const CHIPS: Record<Layout, { btc: Vec2; eth: Vec2; sol: Vec2 }> = {
  tall: { btc: [-84, -262], eth: [84, -230], sol: [-92, -52] },
  wide: { btc: [-138, -176], eth: [140, -138], sol: [-134, -76] },
};

function Defs({ u }: { u: string }): ReactElement {
  return (
    <>
      <radialGradient id={`${u}-ocean`} cx="0.34" cy="0.28" r="0.78">
        <stop offset="0" stopColor="#3b3e4a" />
        <stop offset="0.42" stopColor="#1c1e26" />
        <stop offset="0.8" stopColor="#0d0e12" />
        <stop offset="1" stopColor="#09090b" />
      </radialGradient>
      {/* terminator: darkens the side turned away from the key light */}
      <radialGradient id={`${u}-term`} cx="0.3" cy="0.24" r="0.95">
        <stop offset="0.38" stopColor="#000" stopOpacity="0" />
        <stop offset="0.7" stopColor="#000" stopOpacity="0.55" />
        <stop offset="1" stopColor="#000" stopOpacity="0.85" />
      </radialGradient>
      {/* bounce light on the shadow-side limb */}
      <linearGradient id={`${u}-rim`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
        <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.78" stopColor="#fff" stopOpacity="0.04" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.26" />
      </linearGradient>
      <radialGradient id={`${u}-limbfade`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.55" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
      </radialGradient>
      <mask
        id={`${u}-limb`}
        maskUnits="userSpaceOnUse"
        x={GX - SR - 2}
        y={GY - SR - 2}
        width={SR * 2 + 4}
        height={SR * 2 + 4}
      >
        <circle cx={GX} cy={GY} r={SR} fill={`url(#${u}-limbfade)`} />
      </mask>
      <clipPath id={`${u}-ball`}>
        <circle cx={GX} cy={GY} r={SR} />
      </clipPath>
      {/* polished meridian ring: lit on the left, falling off to the right */}
      <linearGradient
        id={`${u}-brass`}
        gradientUnits="userSpaceOnUse"
        x1={GX - SR}
        y1={GY - SR}
        x2={GX + SR}
        y2={GY + SR}
      >
        <stop offset="0" stopColor="#d4d4d8" />
        <stop offset="0.35" stopColor="#8b8b96" />
        <stop offset="0.7" stopColor="#4a4a53" />
        <stop offset="1" stopColor="#2a2a30" />
      </linearGradient>
    </>
  );
}

function Ring({ u, d }: { u: string; d: string }): ReactElement {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#0b0b0e" strokeWidth={4.2} />
      <path d={d} stroke={`url(#${u}-brass)`} strokeWidth={2.8} />
      <path
        d={d}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={0.6}
        transform="translate(-0.7 -0.7)"
      />
    </g>
  );
}

function Scene({ u, layout }: { u: string; layout: Layout }): ReactElement {
  const c = CHIPS[layout];
  const north = iso(0, 0, CZ + RR);
  const sphereShadow = iso(34, 14, 0);
  const hubs = Object.values(HUBS)
    .map((h) => unit(h[1], h[0]))
    .filter((n) => facing(n) > 0.12)
    .map((n) => proj(n));

  return (
    <>
      <Floor u={u} size={130} step={18} />
      {/* the sphere's own soft shadow, thrown toward the front-right */}
      <ellipse
        cx={sphereShadow[0]}
        cy={sphereShadow[1]}
        rx={SR * 0.92}
        ry={SR * 0.4}
        fill="#000"
        opacity={0.38}
        filter={`url(#${u}-soft)`}
      />

      {/* stand: weighted base, collar and neck */}
      <Cylinder u={u} x={0} y={0} z={0} r={36} h={8} />
      <Cylinder u={u} x={0} y={0} z={8} r={14} h={5} topFill={`url(#${u}-top-lit)`} />
      <Cylinder u={u} x={0} y={0} z={13} r={3.2} h={CZ - RR - 13} />

      {/* meridian ring, full length (the sphere hides its far side) */}
      <Ring u={u} d={RING_ALL} />

      {/* sphere */}
      <circle cx={GX} cy={GY} r={SR} fill={`url(#${u}-ocean)`} />
      <g clipPath={`url(#${u}-ball)`}>
        <g mask={`url(#${u}-limb)`}>
          <path d={GRATICULE} stroke="rgba(255,255,255,0.075)" strokeWidth={0.6} fill="none" />
          <g fill="#e4e4e7">
            {DOTS.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} />
            ))}
          </g>
        </g>
        <circle cx={GX} cy={GY} r={SR} fill={`url(#${u}-term)`} />
        {/* specular hotspot (soft lobe + tight core) */}
        <ellipse
          cx={GX - SR * 0.42}
          cy={GY - SR * 0.5}
          rx={SR * 0.26}
          ry={SR * 0.16}
          transform={`rotate(-38 ${GX - SR * 0.42} ${GY - SR * 0.5})`}
          fill="#fff"
          opacity={0.12}
          filter={`url(#${u}-soft)`}
        />
        <ellipse
          cx={GX - SR * 0.45}
          cy={GY - SR * 0.52}
          rx={SR * 0.07}
          ry={SR * 0.04}
          transform={`rotate(-38 ${GX - SR * 0.45} ${GY - SR * 0.52})`}
          fill="#fff"
          opacity={0.35}
          filter={`url(#${u}-tight)`}
        />
        {/* bounce light hugging the lower-right limb */}
        <circle
          cx={GX + 3}
          cy={GY + 3}
          r={SR}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.05}
          strokeWidth={6}
          filter={`url(#${u}-tight)`}
        />
      </g>
      <circle
        cx={GX}
        cy={GY}
        r={SR - 0.4}
        fill="none"
        stroke={`url(#${u}-rim)`}
        strokeWidth={0.9}
      />

      {/* live routes: faint great-circle arcs with ticks racing along them */}
      <g fill="none" strokeLinecap="round">
        {ROUTES.map((r, i) => (
          <g key={i}>
            <path d={r.d} stroke="rgba(255,255,255,0.22)" strokeWidth={0.7} />
            <path
              d={r.d}
              pathLength={100}
              stroke={i % 2 ? '#ffffff' : PROFIT}
              strokeWidth={1.4}
              className="iso-comet"
              filter={`url(#${u}-bloom)`}
              style={
                {
                  '--seg': 14,
                  '--gap': 120,
                  '--dur': `${3.2 + i * 0.7}s`,
                  '--delay': `${-i * 1.1}s`,
                } as CSSVars
              }
            />
          </g>
        ))}
      </g>
      {hubs.map(([x, y], i) => (
        <g key={i}>
          <g opacity={0.35}>
            <circle
              cx={x}
              cy={y}
              r={3.2}
              fill={PROFIT}
              className="iso-pulse"
              style={{ '--lo': 0.25, '--dur': '3.6s', '--delay': `${i * 0.6}s` } as CSSVars}
            />
          </g>
          <circle cx={x} cy={y} r={1.15} fill="#ecfdf5" />
        </g>
      ))}

      {/* near half of the ring + polar pin on top of the sphere */}
      <Ring u={u} d={RING_FRONT} />
      <Cylinder u={u} x={0} y={0} z={CZ + R - 2} r={1.6} h={RR - R + 2} />
      <Cylinder u={u} x={0} y={0} z={CZ + RR - 1} r={3.4} h={2.6} topFill={`url(#${u}-top-lit)`} />
      <circle cx={north[0] - 1} cy={north[1] - 2.2} r={0.9} fill="#fff" opacity={0.7} />

      {/* floating ticks */}
      <Chip
        u={u}
        at={c.btc}
        accent={PROFIT}
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s' }}
      >
        BTC 97,412.5
      </Chip>
      <Chip
        u={u}
        at={c.eth}
        accent={LOSS}
        className="iso-float"
        style={{ '--delay': '1.3s', '--lift': '-4px', '--dur': '7s' }}
      >
        ETH 3,612.08
      </Chip>
      <Chip
        u={u}
        at={c.sol}
        accent={PROFIT}
        className="iso-float"
        style={{ '--delay': '2.5s', '--lift': '-4px', '--dur': '7s' }}
      >
        SOL 241.30
      </Chip>
    </>
  );
}

/** Live Binance price feed — a desk globe streaming ticks between hubs. */
export function IsoGlobe({ className }: { className?: string }): ReactElement {
  const a = cleanId(useId());
  const b = cleanId(useId());
  const base = className ?? 'h-full w-full';
  return (
    <>
      {/* tall bento cell (lg) */}
      <IsoSvg
        u={a}
        viewBox="-150 -296 300 400"
        className={`${base} hidden lg:block`}
        extraDefs={<Defs u={a} />}
      >
        <Scene u={a} layout="tall" />
      </IsoSvg>
      {/* wide card (mobile / tablet) */}
      <IsoSvg
        u={b}
        viewBox="-210 -220 420 248"
        className={`${base} lg:hidden`}
        extraDefs={<Defs u={b} />}
      >
        <Scene u={b} layout="wide" />
      </IsoSvg>
    </>
  );
}
