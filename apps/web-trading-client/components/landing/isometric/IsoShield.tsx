import type {
  Extruded,
  Face,
  Mat,
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoShield';
import { type ReactElement, type ReactNode, useId } from 'react';

import { CastShadow, Chip, type CSSVars, IsoSvg, LOSS, PROFIT } from './IsoKit';
import { cleanId, COS30, iso, pts, type Vec2 } from './isometric';

const vnorm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const vdot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vsub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** a + b·s + c·t + e·q (all vectors) */
const comb = (a: V3, b: V3, s: number, c: V3 = [0, 0, 0], t = 0, e: V3 = [0, 0, 0], q = 0): V3 => [
  a[0] + b[0] * s + c[0] * t + e[0] * q,
  a[1] + b[1] * s + c[1] * t + e[1] * q,
  a[2] + b[2] * s + c[2] * t + e[2] * q,
];
const r2 = (n: number): number => Math.round(n * 100) / 100;

const LIGHT = vnorm([-0.5, 0.25, 0.85]);
const VIEW = vnorm([1, 1, 1]);
const HALF = vnorm([LIGHT[0] + VIEW[0], LIGHT[1] + VIEW[1], LIGHT[2] + VIEW[2]]);

export const GRAPHITE: Mat = { c: [70, 70, 81], ks: 0.1, shin: 16 };
export const METAL: Mat = { c: [120, 120, 134], amb: 0.24, kd: 0.68, ks: 0.6, shin: 26 };
export const CHROME: Mat = { c: [176, 176, 188], amb: 0.2, kd: 0.6, ks: 0.95, shin: 40 };
export const EMERALD_CLOTH: Mat = { c: [44, 196, 140], amb: 0.34, kd: 0.72, ks: 0.22, shin: 12 };

/** Colour of a facet with outward normal `n`. `k` scales the diffuse part (AO, reeding…). */
export function shade(n: V3, m: Mat, k = 1): string {
  const amb = m.amb ?? 0.3;
  const kd = m.kd ?? 0.72;
  const ks = m.ks ?? 0.15;
  const shin = m.shin ?? 18;
  const diff = Math.max(0, (vdot(n, LIGHT) + 0.25) / 1.25);
  const spec = ks * Math.max(0, vdot(n, HALF)) ** shin;
  const fres = (1 - Math.abs(vdot(n, VIEW))) ** 4 * 0.1;
  const ch = (c: number): number =>
    Math.round(Math.min(255, c * (amb + kd * diff) * k + 255 * (spec + fres) * k));
  return `rgb(${ch(m.c[0])},${ch(m.c[1])},${ch(m.c[2])})`;
}

const depthOf = (p: V3[]): number =>
  p.reduce((s, q) => s + q[0] + q[1] + q[2], 0) / Math.max(1, p.length);

/** Painter-sorted facets. Each facet is stroked in its own colour to hide AA seams. */
export function MeshFaces({ faces, overlay }: { faces: Face[]; overlay?: string }): ReactElement {
  const sorted = [...faces].sort((a, b) => a.d - b.d);
  return (
    <g strokeLinejoin="round">
      {sorted.map((f, i) => (
        <polygon key={i} points={pts(...f.p)} fill={f.fill} stroke={f.fill} strokeWidth={0.45} />
      ))}
      {overlay
        ? sorted.map((f, i) => <polygon key={`o${i}`} points={pts(...f.p)} fill={overlay} />)
        : null}
    </g>
  );
}

/** Screen-space linear part of the projection. */
const lin = (v: V3): Vec2 => [(v[0] - v[1]) * COS30, (v[0] + v[1]) * 0.5 - v[2]];

/** SVG matrix mapping a flat (u, v) drawing onto an arbitrary plane spanned by e1, e2. */
export function faceMatrix(at: V3, e1: V3, e2: V3): string {
  const [ox, oy] = iso(at[0], at[1], at[2]);
  const a = lin(e1);
  const b = lin(e2);
  return `matrix(${r2(a[0])} ${r2(a[1])} ${r2(b[0])} ${r2(b[1])} ${ox} ${oy})`;
}

/** Rounded rectangle outline, origin at its top-left. */
export function roundRect(w: number, h: number, r: number, seg = 5): P2[] {
  const out: P2[] = [];
  const corners: [number, number, number][] = [
    [w - r, r, -90],
    [w - r, h - r, 0],
    [r, h - r, 90],
    [r, r, 180],
  ];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = ((a0 + (90 * i) / seg) * Math.PI) / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return out;
}

export function circle(r: number, seg = 48, cx = 0, cy = 0): P2[] {
  return Array.from({ length: seg }, (_, i): P2 => {
    const a = (i / seg) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/**
 * Extrude a flat outline (drawn in the plane at + u·e1 + v·e2) by `len`
 * along `dir`. Returns the visible side facets, the visible cap polygon and
 * the cap's near (bevel) / far (rim) edges as path strings.
 */
export function extrude({
  outline,
  at,
  e1,
  e2,
  dir,
  len,
  mat,
  reed = 0,
}: {
  outline: readonly P2[];
  at: V3;
  e1: V3;
  e2: V3;
  dir: V3;
  len: number;
  mat: Mat;
  /** Darken every other side facet (milled coin edge). */
  reed?: number;
}): Extruded {
  const n = outline.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = outline[i] ?? [0, 0];
    const b = outline[(i + 1) % n] ?? [0, 0];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sgn = area >= 0 ? 1 : -1;
  const P = (q: P2, t: number): V3 => comb(at, e1, q[0], e2, q[1], dir, t);
  const capT = vdot(dir, VIEW) > 0 ? len : 0;
  const sides: Face[] = [];
  const near: string[] = [];
  const far: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = outline[i] ?? [0, 0];
    const b = outline[(i + 1) % n] ?? [0, 0];
    const du = b[0] - a[0];
    const dv = b[1] - a[1];
    const l = Math.hypot(du, dv) || 1;
    const nu = (sgn * dv) / l;
    const nv = (-sgn * du) / l;
    const nw = vnorm(comb([0, 0, 0], e1, nu, e2, nv));
    const pa = iso(...P(a, capT));
    const pb = iso(...P(b, capT));
    const seg = `M${pa[0]} ${pa[1]}L${pb[0]} ${pb[1]}`;
    if (vdot(nw, VIEW) > 0.0005) {
      const quad = [P(a, 0), P(b, 0), P(b, len), P(a, len)];
      const k = reed && i % 2 ? 1 - reed : 1;
      sides.push({ p: quad, fill: shade(nw, mat, k), d: depthOf(quad) });
      near.push(seg);
    } else {
      far.push(seg);
    }
  }
  return { sides, cap: outline.map((q) => P(q, capT)), near: near.join(''), far: far.join('') };
}

/**
 * Surface of revolution around a vertical axis. `profile` is a list of
 * (radius, z) points running outward along the bottom, up the side and
 * back inward over the top (counter-clockwise in the r/z plane).
 */
export function lathe({
  at,
  profile,
  seg = 40,
  mat,
  reed,
  twoSided = false,
}: {
  at: V3;
  profile: readonly P2[];
  seg?: number;
  mat: Mat;
  reed?: { segs: readonly number[]; k: number };
  twoSided?: boolean;
}): Face[] {
  const faces: Face[] = [];
  const p = (r: number, a: number, z: number): V3 => [
    at[0] + r * Math.cos(a),
    at[1] + r * Math.sin(a),
    at[2] + z,
  ];
  for (let j = 0; j < profile.length - 1; j++) {
    const [ra, za] = profile[j] ?? [0, 0];
    const [rb, zb] = profile[j + 1] ?? [0, 0];
    const dr = rb - ra;
    const dz = zb - za;
    const l = Math.hypot(dr, dz);
    if (l < 1e-6 || (ra < 1e-6 && rb < 1e-6)) continue;
    const nr = dz / l;
    const nz = -dr / l;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2;
      const a1 = ((i + 1) / seg) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      let nw: V3 = [nr * Math.cos(am), nr * Math.sin(am), nz];
      let k = 1;
      if (vdot(nw, VIEW) <= 0) {
        if (!twoSided) continue;
        nw = [-nw[0], -nw[1], -nw[2]];
        k = 0.78;
      }
      if (reed?.segs.includes(j) && i % 2) k *= 1 - reed.k;
      const quad = [p(ra, a0, za), p(ra, a1, za), p(rb, a1, zb), p(rb, a0, zb)];
      faces.push({ p: quad, fill: shade(nw, mat, k), d: depthOf(quad) });
    }
  }
  return faces;
}

/** Rippled cloth sheet hanging from its left edge (u = 0). Two-sided. */
export function cloth({
  at,
  e1,
  e2,
  nrm,
  w,
  h,
  nu = 18,
  nv = 6,
  amp = 4,
  waves = 1.4,
  phase = 0,
  droop = 0,
  mat,
}: {
  at: V3;
  e1: V3;
  e2: V3;
  nrm: V3;
  w: number;
  h: number;
  nu?: number;
  nv?: number;
  amp?: number;
  waves?: number;
  phase?: number;
  droop?: number;
  mat: Mat;
}): Face[] {
  const P = (i: number, j: number): V3 => {
    const uu = (i / nu) * w;
    const vv = (j / nv) * h;
    const f = (uu / w) ** 0.75;
    const disp = amp * f * Math.sin(Math.PI * 2 * waves * (uu / w) + phase + (vv / h) * 0.7);
    const sag = droop * (uu / w) ** 2;
    return comb(at, e1, uu, e2, vv + sag, nrm, disp);
  };
  const faces: Face[] = [];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = P(i, j);
      const b = P(i + 1, j);
      const c = P(i + 1, j + 1);
      const d = P(i, j + 1);
      let n = vnorm(vcross(vsub(b, a), vsub(d, a)));
      let k = 1;
      if (vdot(n, VIEW) < 0) {
        n = [-n[0], -n[1], -n[2]];
        k = 0.8;
      }
      const quad = [a, b, c, d];
      faces.push({ p: quad, fill: shade(n, mat, k), d: depthOf(quad) });
    }
  }
  return faces;
}

/** Monotone-chain convex hull of screen points. */
function hull(points: Vec2[]): Vec2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: Vec2, a: Vec2, b: Vec2): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Vec2[] = [];
  for (const q of p) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2] ?? q, lower[lower.length - 1] ?? q, q) <= 0
    )
      lower.pop();
    lower.push(q);
  }
  const upper: Vec2[] = [];
  for (const q of [...p].reverse()) {
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2] ?? q, upper[upper.length - 1] ?? q, q) <= 0
    )
      upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** Soft cast shadow + contact AO for an arbitrary footprint (world points on one z plane). */
export function FootShadow({
  u,
  foot,
  h,
  opacity = 1,
}: {
  u: string;
  foot: V3[];
  h: number;
  opacity?: number;
}): ReactElement {
  const len = Math.min(h, 90);
  const shifted = foot.map((q): V3 => [q[0] + len * 0.62, q[1] + len * 0.22, q[2]]);
  const cast = hull([...foot, ...shifted].map((q) => iso(...q)));
  const contact = hull(foot.map((q) => iso(...q)));
  const s = (list: Vec2[]): string => list.map((q) => `${q[0]},${q[1]}`).join(' ');
  return (
    <g opacity={opacity} pointerEvents="none">
      <polygon points={s(cast)} fill="#000" opacity={0.42} filter={`url(#${u}-soft)`} />
      <polygon
        points={s(contact)}
        fill="#000"
        opacity={0.7}
        filter={`url(#${u}-tight)`}
        transform="translate(0.6 1)"
      />
    </g>
  );
}

/** Ground grid that fades out radially (no hard-edged sheen polygon). */
export function GridFloor({
  u,
  rx,
  ry,
  step,
  cx = 0,
  cy = 0,
}: {
  u: string;
  rx: number;
  ry: number;
  step: number;
  cx?: number;
  cy?: number;
}): ReactElement {
  const span = Math.ceil((rx + ry * 2) / step) * step;
  const lines: string[] = [];
  for (let i = -span; i <= span + 0.01; i += step) {
    lines.push(pts([i, -span, 0], [i, span, 0]));
    lines.push(pts([-span, i, 0], [span, i, 0]));
  }
  const id = `${u}-gridmask`;
  return (
    <g pointerEvents="none">
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x={cx - rx}
        y={cy - ry}
        width={rx * 2}
        height={ry * 2}
      >
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${u}-floor-fade-mask)`} />
      </mask>
      <ellipse cx={cx} cy={cy} rx={rx * 0.8} ry={ry * 0.8} fill={`url(#${u}-floor-fade)`} />
      <g mask={`url(#${id})`} stroke="rgba(255,255,255,0.05)" strokeWidth={0.6}>
        {lines.map((p, i) => (
          <polyline key={i} points={p} />
        ))}
      </g>
    </g>
  );
}

/** Gradients the meshes rely on (add to `extraDefs`). */
export function ShadeDefs({ u }: { u: string }): ReactElement {
  return (
    <>
      <linearGradient id={`${u}-mao`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="0.55" stopColor="#000" stopOpacity="0.1" />
        <stop offset="1" stopColor="#000" stopOpacity="0.5" />
      </linearGradient>
      <linearGradient id={`${u}-glare`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0.025" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${u}-metalface`} x1="0" y1="0" x2="0.75" y2="1">
        <stop offset="0" stopColor="#77778a" />
        <stop offset="0.45" stopColor="#3c3c47" />
        <stop offset="1" stopColor="#1a1a20" />
      </linearGradient>
      <linearGradient id={`${u}-led`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={PROFIT} stopOpacity="0.2" />
        <stop offset="0.5" stopColor={PROFIT} stopOpacity="1" />
        <stop offset="1" stopColor={PROFIT} stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id={`${u}-spill`}>
        <stop offset="0" stopColor={PROFIT} stopOpacity="0.5" />
        <stop offset="1" stopColor={PROFIT} stopOpacity="0" />
      </radialGradient>
    </>
  );
}

/** Rounded-corner block resting on (x, y, z): the workhorse plinth / tier / bar. */
export function Block({
  u,
  x,
  y,
  z = 0,
  w,
  d,
  h,
  r = 4,
  mat = GRAPHITE,
  top,
  shadow,
  children,
}: {
  u: string;
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  r?: number;
  mat?: Mat;
  top?: string;
  shadow?: boolean;
  children?: ReactNode;
}): ReactElement {
  const ex = extrude({
    outline: roundRect(w, d, r),
    at: [x, y, z],
    e1: [1, 0, 0],
    e2: [0, 1, 0],
    dir: [0, 0, 1],
    len: h,
    mat,
  });
  return (
    <g>
      {(shadow ?? z === 0) ? <CastShadow u={u} x={x} y={y} z={z} w={w} d={d} h={h} /> : null}
      <MeshFaces faces={ex.sides} overlay={h > 4 ? `url(#${u}-mao)` : undefined} />
      <polygon points={pts(...ex.cap)} fill={top ?? `url(#${u}-top)`} />
      <path d={ex.far} stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />
      <path d={ex.near} stroke="rgba(255,255,255,0.32)" strokeWidth={0.8} strokeLinecap="round" />
      {children}
    </g>
  );
}

/* ------------------------------------------------------------------
 * Goal flag on a stepped podium (shared with the Offerings "Goal" card)
 * ------------------------------------------------------------------ */

/** Stepped podium with an emerald light seam, a chrome pole and a cloth flag. Drawn around the world origin. */
export function FlagDiscs({ u, pole = 86 }: { u: string; pole?: number }): ReactElement {
  const tiers = [
    { s: 50, h: 11 },
    { s: 37, h: 10 },
    { s: 24, h: 10 },
  ];
  let z = 0;
  const placed = tiers.map((t) => {
    const out = { ...t, z };
    z += t.h;
    return out;
  });
  const topZ = z;
  const t3 = placed[2] ?? { s: 24, h: 10, z: 21 };
  const seamZ = t3.z + 0.2;
  const seam = pts(
    [-t3.s - 1.5, t3.s + 1.5, seamZ],
    [t3.s + 1.5, t3.s + 1.5, seamZ],
    [t3.s + 1.5, -t3.s - 1.5, seamZ],
  );
  const poleTop = topZ + pole;
  const poleFaces = [
    ...lathe({
      at: [0, 0, topZ],
      profile: [
        [0, 0],
        [6, 0],
        [6, 2.4],
        [4.6, 3.6],
        [0, 3.6],
      ],
      seg: 28,
      mat: METAL,
    }),
  ];
  const shaft = lathe({
    at: [0, 0, topZ + 3.6],
    profile: [
      [0, 0],
      [1.9, 0],
      [1.9, pole - 3.6],
      [0, pole - 3.6],
    ],
    seg: 18,
    mat: CHROME,
  });
  const ballProfile: P2[] = Array.from({ length: 9 }, (_, i): P2 => {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    return [r2(3.6 * Math.cos(a)), r2(3.6 + 3.6 * Math.sin(a))];
  });
  const ball = lathe({ at: [0, 0, poleTop - 0.5], profile: ballProfile, seg: 20, mat: CHROME });
  const flag = cloth({
    at: [1.6, 0, poleTop - 5],
    e1: [1, 0, 0],
    e2: [0, 0, -1],
    nrm: [0, 1, 0],
    w: 62,
    h: 38,
    nu: 30,
    nv: 8,
    amp: 7,
    waves: 1.5,
    phase: 0.4,
    droop: 7,
    mat: EMERALD_CLOTH,
  });
  // cloth sleeve wrapped around the pole at the hoist
  const sleeve = lathe({
    at: [0, 0, poleTop - 5 - 38],
    profile: [
      [0, 0],
      [2.8, 0],
      [2.8, 38.5],
      [0, 38.5],
    ],
    seg: 16,
    mat: { ...EMERALD_CLOTH, c: [34, 150, 108] },
  });
  const spill = iso(t3.s + 10, t3.s + 10, t3.z);
  const ringTop = iso(0, 0, topZ);
  return (
    <g>
      {placed.map((t, i) => (
        <Block
          key={i}
          u={u}
          x={-t.s}
          y={-t.s}
          z={t.z}
          w={t.s * 2}
          d={t.s * 2}
          h={t.h}
          r={6 - i}
          top={i === 2 ? `url(#${u}-top-lit)` : undefined}
          shadow={i === 0 ? true : false}
        />
      ))}
      {/* emerald light seam under the top tier, spilling onto the step below */}
      <ellipse
        cx={spill[0] - 18}
        cy={spill[1] - 6}
        rx={46}
        ry={16}
        fill={`url(#${u}-spill)`}
        opacity={0.28}
      />
      <polyline
        points={seam}
        stroke={PROFIT}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${u}-bloom)`}
        opacity={0.9}
      />
      {/* engraved target rings on the top tier */}
      {[16, 10].map((rr) => {
        const e = { rx: rr * Math.SQRT2 * COS30, ry: rr * Math.SQRT2 * 0.5 };
        return (
          <g key={rr}>
            <ellipse
              cx={ringTop[0]}
              cy={ringTop[1] + 0.7}
              rx={e.rx}
              ry={e.ry}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth={0.7}
            />
            <ellipse
              cx={ringTop[0]}
              cy={ringTop[1]}
              rx={e.rx}
              ry={e.ry}
              stroke="rgba(0,0,0,0.55)"
              strokeWidth={0.8}
            />
          </g>
        );
      })}
      <MeshFaces faces={poleFaces} />
      <MeshFaces faces={shaft} />
      <MeshFaces faces={ball} />
      <MeshFaces faces={sleeve} />
      <MeshFaces faces={flag} />
    </g>
  );
}

/* ------------------------------------------------------------------
 * Take-profit & stop-loss scene
 * ------------------------------------------------------------------ */

const SHIELD_PATH = 'M28 0 L54 9 V30 C54 48 43 59 28 66 C13 59 2 48 2 30 V9 Z';

/** Sampled shield outline matching SHIELD_PATH. */
function shieldOutline(): P2[] {
  const cubic = (p0: P2, p1: P2, p2: P2, p3: P2, n: number): P2[] =>
    Array.from({ length: n }, (_, i): P2 => {
      const t = (i + 1) / n;
      const m = 1 - t;
      return [
        m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0],
        m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1],
      ];
    });
  return [
    [28, 0],
    [54, 9],
    [54, 30],
    ...cubic([54, 30], [54, 48], [43, 59], [28, 66], 10),
    ...cubic([28, 66], [13, 59], [2, 48], [2, 30], 10),
    [2, 9],
  ];
}

/** Extruded metal shield in the front-left plane with an embossed inner plate and a glowing check. */
function Shield({ u, at, scale = 1 }: { u: string; at: V3; scale?: number }): ReactElement {
  const outline = shieldOutline().map((q): P2 => [q[0] * scale, q[1] * scale]);
  const ex = extrude({
    outline,
    at,
    e1: [1, 0, 0],
    e2: [0, 0, -1],
    dir: [0, -1, 0],
    len: 9,
    mat: METAL,
  });
  const m = faceMatrix(at, [scale, 0, 0], [0, 0, -scale]);
  return (
    <g>
      <MeshFaces faces={ex.sides} />
      <polygon points={pts(...ex.cap)} fill={`url(#${u}-metalface)`} />
      <path d={ex.near} stroke="rgba(255,255,255,0.35)" strokeWidth={0.8} strokeLinecap="round" />
      <path d={ex.far} stroke="rgba(255,255,255,0.5)" strokeWidth={0.8} strokeLinecap="round" />
      <g transform={m}>
        {/* embossed inner plate: shadow below-right, highlight above-left */}
        <g transform="translate(28 33) scale(0.76) translate(-28 -33)">
          <path d={SHIELD_PATH} fill="#141418" transform="translate(1.2 1.6)" opacity={0.7} />
          <path d={SHIELD_PATH} fill="rgba(255,255,255,0.22)" transform="translate(-0.8 -0.8)" />
          <path d={SHIELD_PATH} fill={`url(#${u}-plate)`} />
        </g>
        <path
          d="M18 34 L25.5 41.5 L39 26"
          stroke="#0a3d2b"
          strokeWidth={4.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0.6 0.9)"
        />
        <path
          d="M18 34 L25.5 41.5 L39 26"
          stroke={PROFIT}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${u}-bloom)`}
          className="iso-pulse"
          style={{ '--lo': 0.7, '--dur': '3.6s' } as CSSVars}
        />
        <path
          d="M18 34 L25.5 41.5 L39 26"
          stroke="#d1fae5"
          strokeWidth={0.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
        />
        {/* glare sweep across the face */}
        <path d="M6 10 L30 2 L12 44 L4 30 Z" fill="#fff" opacity={0.06} />
      </g>
    </g>
  );
}

/** Thick chart slab: bezel, inset screen with TP / SL lines, price path and glass glare. */
function ChartSlab({ u, base }: { u: string; base: V3 }): ReactElement {
  const e1 = vnorm([1, -0.42, 0]);
  const nf = vnorm([0.42, 1, 0]);
  const down: V3 = [0, 0, -1];
  const L = 206;
  const D = 46;
  const plinthH = 12;
  const W = 178;
  const H = 84;
  const T = 9;
  // plinth (rotated rounded slab)
  const plinth = extrude({
    outline: roundRect(L, D, 9, 6),
    at: base,
    e1,
    e2: nf,
    dir: [0, 0, 1],
    len: plinthH,
    mat: GRAPHITE,
  });
  const foot = roundRect(L, D, 9, 3).map((q) => comb(base, e1, q[0], nf, q[1]));
  // panel: front face plane, top-left corner
  const front = comb(base, e1, (L - W) / 2, nf, D / 2 + T / 2, [0, 0, 1], plinthH + H - 2);
  const panel = extrude({
    outline: roundRect(W, H, 7, 5),
    at: front,
    e1,
    e2: down,
    dir: [-nf[0], -nf[1], -nf[2]],
    len: T,
    mat: GRAPHITE,
  });
  const m = faceMatrix(front, e1, down);
  // slot where the panel enters the plinth
  const slot = [
    comb(base, e1, (L - W) / 2 - 3, nf, D / 2 - T / 2 - 2.5, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 + 3, nf, D / 2 - T / 2 - 2.5, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 + 3, nf, D / 2 + T / 2 + 2.5, [0, 0, 1], plinthH),
    comb(base, e1, (L - W) / 2 - 3, nf, D / 2 + T / 2 + 2.5, [0, 0, 1], plinthH),
  ];
  // screen light spilling onto the plinth top in front of the panel
  const spill = [
    comb(base, e1, (L - W) / 2 + 8, nf, D / 2 + T / 2 + 2, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 - 8, nf, D / 2 + T / 2 + 2, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 - 18, nf, D - 6, [0, 0, 1], plinthH),
    comb(base, e1, (L - W) / 2 + 18, nf, D - 6, [0, 0, 1], plinthH),
  ];
  const price: P2[] = [
    [14, 54],
    [26, 48],
    [36, 56],
    [50, 44],
    [62, 50],
    [76, 40],
    [88, 45],
    [102, 35],
    [116, 38],
    [138, 27],
  ];
  const priceD = price.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
  let priceLen = 0;
  for (let i = 1; i < price.length; i++) {
    const a = price[i - 1] ?? [0, 0];
    const b = price[i] ?? [0, 0];
    priceLen += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  priceLen = Math.ceil(priceLen) + 2;
  const hit = price[price.length - 1] ?? [138, 27];
  const mono = 'var(--font-mono, ui-monospace), ui-monospace, monospace';
  return (
    <g>
      <FootShadow u={u} foot={foot} h={plinthH + H * 0.55} />
      <MeshFaces faces={plinth.sides} overlay={`url(#${u}-mao)`} />
      <polygon points={pts(...plinth.cap)} fill={`url(#${u}-top)`} />
      <path d={plinth.far} stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />
      <path
        d={plinth.near}
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      <polygon
        points={pts(...slot)}
        fill="#08080a"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={0.6}
      />
      <polygon points={pts(...spill)} fill="#a7f3d0" opacity={0.07} filter={`url(#${u}-blur)`} />
      {/* panel body */}
      <MeshFaces faces={panel.sides} />
      <polygon points={pts(...panel.cap)} fill="#111115" />
      <path d={panel.far} stroke="rgba(255,255,255,0.14)" strokeWidth={0.7} />
      <path d={panel.near} stroke="rgba(255,255,255,0.22)" strokeWidth={0.7} />
      <g transform={m}>
        {/* bezel lip */}
        <rect
          x={3}
          y={3}
          width={W - 6}
          height={H - 6}
          rx={5}
          fill="#0b0b0e"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={0.6}
        />
        <rect x={7} y={7} width={W - 14} height={H - 14} rx={3} fill={`url(#${u}-screen)`} />
        <clipPath id={`${u}-scr`}>
          <rect x={7} y={7} width={W - 14} height={H - 14} rx={3} />
        </clipPath>
        <g clipPath={`url(#${u}-scr)`}>
          {[40, 70, 100, 130].map((gx) => (
            <line
              key={gx}
              x1={gx}
              y1={20}
              x2={gx}
              y2={H - 7}
              stroke="rgba(255,255,255,0.045)"
              strokeWidth={0.5}
            />
          ))}
          {[37, 47, 57].map((gy) => (
            <line
              key={gy}
              x1={7}
              y1={gy}
              x2={W - 7}
              y2={gy}
              stroke="rgba(255,255,255,0.035)"
              strokeWidth={0.5}
            />
          ))}
          <text
            x={14}
            y={17.5}
            fontSize={6.2}
            fill="rgba(255,255,255,0.62)"
            fontFamily={mono}
            letterSpacing={0.4}
          >
            BTC-USD · 1m
          </text>
          <text x={W - 14} y={17.5} fontSize={6.2} fill={PROFIT} fontFamily={mono} textAnchor="end">
            +4.2%
          </text>
          {/* TP / SL bands */}
          <rect x={7} y={22} width={W - 14} height={5} fill={PROFIT} opacity={0.08} />
          <rect x={7} y={64} width={W - 14} height={5} fill={LOSS} opacity={0.08} />
          <line
            x1={7}
            y1={27}
            x2={W - 30}
            y2={27}
            stroke={PROFIT}
            strokeOpacity={0.9}
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
          <line
            x1={7}
            y1={64}
            x2={W - 30}
            y2={64}
            stroke={LOSS}
            strokeOpacity={0.9}
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
          <rect
            x={W - 29}
            y={22.5}
            width={19}
            height={9}
            rx={2}
            fill="rgba(52,211,153,0.16)"
            stroke={PROFIT}
            strokeOpacity={0.7}
            strokeWidth={0.6}
          />
          <text
            x={W - 19.5}
            y={29.2}
            fontSize={5.8}
            fill={PROFIT}
            fontFamily={mono}
            textAnchor="middle"
            fontWeight={600}
          >
            TP
          </text>
          <rect
            x={W - 29}
            y={59.5}
            width={19}
            height={9}
            rx={2}
            fill="rgba(244,63,94,0.16)"
            stroke={LOSS}
            strokeOpacity={0.7}
            strokeWidth={0.6}
          />
          <text
            x={W - 19.5}
            y={66.2}
            fontSize={5.8}
            fill={LOSS}
            fontFamily={mono}
            textAnchor="middle"
            fontWeight={600}
          >
            SL
          </text>
          {/* price */}
          <path d={`${priceD} L${hit[0]} ${H - 7} L14 ${H - 7} Z`} fill={`url(#${u}-area)`} />
          <path
            d={priceD}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
          <path
            d={priceD}
            stroke="#f4f4f5"
            strokeWidth={1.4}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="iso-draw"
            filter={`url(#${u}-bloom)`}
            style={{ '--len': priceLen, '--dur': '7s' } as CSSVars}
          />
          <g transform={`translate(${hit[0]} ${hit[1]})`}>
            <g className="iso-hit" style={{ '--dur': '7s' } as CSSVars}>
              <circle r={8} stroke={PROFIT} strokeWidth={1.1} />
            </g>
            <circle r={2.4} fill={PROFIT} filter={`url(#${u}-bloom)`} />
          </g>
        </g>
        {/* glass glare */}
        <path d={`M7 7 H${W * 0.55} L${W * 0.3} ${H - 7} H7 Z`} fill={`url(#${u}-glare)`} />
        <rect
          x={7.4}
          y={7.4}
          width={W - 14.8}
          height={H - 14.8}
          rx={2.8}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={0.6}
        />
      </g>
    </g>
  );
}

/** Round emitter puck the shield hovers above. */
function Puck({ u, x, y }: { u: string; x: number; y: number }): ReactElement {
  const faces = lathe({
    at: [x, y, 0],
    profile: [
      [0, 0],
      [30, 0],
      [30, 6.5],
      [28.6, 8.2],
      [0, 8.2],
    ],
    seg: 48,
    mat: GRAPHITE,
  });
  const top = iso(x, y, 8.2);
  const e = (rr: number): { rx: number; ry: number } => ({
    rx: rr * Math.SQRT2 * COS30,
    ry: rr * Math.SQRT2 * 0.5,
  });
  const disc = e(28.6);
  const ring = e(21);
  const sh = iso(x + 8, y + 3, 8.2);
  return (
    <g>
      <FootShadow u={u} foot={circle(30, 24, x, y).map((q): V3 => [q[0], q[1], 0])} h={10} />
      <MeshFaces faces={faces} />
      <ellipse cx={top[0]} cy={top[1]} rx={disc.rx} ry={disc.ry} fill={`url(#${u}-disc)`} />
      <ellipse
        cx={top[0]}
        cy={top[1]}
        rx={ring.rx + 2}
        ry={ring.ry + 1}
        stroke="rgba(0,0,0,0.6)"
        strokeWidth={2.2}
      />
      <ellipse
        cx={top[0]}
        cy={top[1]}
        rx={ring.rx}
        ry={ring.ry}
        fill={`url(#${u}-spill)`}
        opacity={0.35}
      />
      <ellipse
        cx={top[0]}
        cy={top[1]}
        rx={ring.rx}
        ry={ring.ry}
        stroke={PROFIT}
        strokeWidth={1.2}
        filter={`url(#${u}-bloom)`}
        className="iso-pulse"
        style={{ '--lo': 0.55, '--dur': '3.6s' } as CSSVars}
      />
      {/* contact shadow of the hovering shield */}
      <ellipse
        cx={sh[0]}
        cy={sh[1]}
        rx={22}
        ry={7}
        fill="#000"
        opacity={0.45}
        filter={`url(#${u}-soft)`}
      />
    </g>
  );
}

/**
 * Take-profit & stop-loss: price on a chart slab hits the TP line, the
 * position auto-closes (shield) and the goal flag goes up.
 */
export function IsoShield({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const slabBase: V3 = [-208, 82, 0];
  const puck: V3 = [50, -22, 0];
  const podium: V3 = [139, -132, 0];
  const shieldScale = 1.18;
  const shieldAt: V3 = [puck[0] - 28 * shieldScale, puck[1] + 4, 96];
  const trace = (list: V3[]): string =>
    list.map((q, i) => `${i ? 'L' : 'M'}${iso(...q).join(' ')}`).join(' ');
  const rail = trace([
    [-4, 28, 0],
    [puck[0] - 32, 26, 0],
    [puck[0] - 32, puck[1], 0],
  ]);
  const rail2 = trace([
    [puck[0] + 31, puck[1], 0],
    [podium[0] - 52, puck[1], 0],
    [podium[0] - 52, podium[1], 0],
  ]);
  const tpChip: Vec2 = [-28, -126];
  const autoChip = iso(puck[0] + 40, puck[1] - 34, 118);
  const slChip: Vec2 = [-302, -30];

  return (
    <IsoSvg
      u={u}
      viewBox="0 0 720 214"
      className={className}
      extraDefs={
        <>
          <ShadeDefs u={u} />
          <linearGradient id={`${u}-screen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#101015" />
            <stop offset="1" stopColor="#060608" />
          </linearGradient>
          <linearGradient id={`${u}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={PROFIT} stopOpacity="0.2" />
            <stop offset="1" stopColor={PROFIT} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${u}-plate`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#4a4a56" />
            <stop offset="1" stopColor="#1c1c22" />
          </linearGradient>
        </>
      }
    >
      <g transform="translate(360 154)">
        <GridFloor u={u} rx={340} ry={120} step={26} cy={-10} />

        {/* floor traces: chart → auto-close → goal */}
        <g fill="none" strokeLinejoin="round">
          <path d={rail} stroke="rgba(255,255,255,0.1)" strokeWidth={1.6} />
          <path d={rail2} stroke="rgba(255,255,255,0.1)" strokeWidth={1.6} />
          <path
            d={rail}
            stroke={PROFIT}
            strokeWidth={1.2}
            className="iso-comet"
            filter={`url(#${u}-bloom)`}
            style={{ '--seg': 26, '--gap': 220, '--dur': '3.6s' } as CSSVars}
          />
          <path
            d={rail2}
            stroke={PROFIT}
            strokeWidth={1.2}
            className="iso-comet"
            filter={`url(#${u}-bloom)`}
            style={{ '--seg': 26, '--gap': 240, '--dur': '3.6s', '--delay': '1.2s' } as CSSVars}
          />
        </g>

        {/* back → front: chart slab, goal podium, shield on its puck */}
        <ChartSlab u={u} base={slabBase} />
        <g transform={`translate(${iso(...podium).join(' ')})`}>
          <FlagDiscs u={u} pole={84} />
        </g>

        <Puck u={u} x={puck[0]} y={puck[1]} />
        <g className="iso-float" style={{ '--lift': '-6px', '--dur': '6.5s' } as CSSVars}>
          <Shield u={u} at={shieldAt} scale={shieldScale} />
        </g>

        <Chip
          u={u}
          at={[tpChip[0], tpChip[1]]}
          accent={PROFIT}
          className="iso-float"
          style={{ '--lift': '-4px' }}
        >
          TP hit · +4.2%
        </Chip>
        <Chip
          u={u}
          at={[autoChip[0], autoChip[1]]}
          className="iso-float"
          style={{ '--delay': '2.4s', '--lift': '-4px' }}
        >
          auto-close
        </Chip>
        <Chip
          u={u}
          at={[slChip[0], slChip[1]]}
          accent={LOSS}
          className="iso-float"
          style={{ '--delay': '1.5s', '--lift': '-4px' }}
        >
          SL armed
        </Chip>
      </g>
    </IsoSvg>
  );
}

export type {
  Extruded,
  Face,
  Mat,
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoShield';
