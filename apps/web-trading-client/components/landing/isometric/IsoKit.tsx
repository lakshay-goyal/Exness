import type {
  CSSVars,
  Tone,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
import type { ReactElement, ReactNode } from 'react';

import { cylinder, iso, isoEllipse, prism, type PrismSpec, pts, type Vec2 } from './isometric';

/* ------------------------------------------------------------------
 * Shared SVG building blocks for the isometric illustrations.
 * Every illustration calls `useId()` → `cleanId()` and passes the result
 * down as `u` so gradient / filter ids never collide on the page.
 * ------------------------------------------------------------------ */

export const EDGE = 'rgba(255,255,255,0.14)';
export const EDGE_LIT = 'rgba(255,255,255,0.3)';
export const PROFIT = '#34d399';
export const LOSS = '#f43f5e';
export const VIOLET = '#a78bfa';

/** Keyframes for all iso illustrations. Hoisted + de-duplicated by React 19. */
export function IsoStyles(): ReactElement {
  return (
    <style href="iso-kit-styles" precedence="default">{`
@keyframes iso-float{0%,100%{transform:translateY(0)}50%{transform:translateY(var(--lift,-6px))}}
.iso-float{animation:iso-float var(--dur,6s) ease-in-out infinite;animation-delay:var(--delay,0s)}
@keyframes iso-travel{0%{transform:translate(0,0);opacity:0}12%{opacity:1}88%{opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}
.iso-travel{animation:iso-travel var(--dur,3s) linear infinite;animation-delay:var(--delay,0s)}
@keyframes iso-dash{to{stroke-dashoffset:-16}}
.iso-dash{stroke-dasharray:3 5;animation:iso-dash 1.6s linear infinite}
@keyframes iso-dash-slow{to{stroke-dashoffset:-48}}
.iso-dash-slow{stroke-dasharray:14 10 2 22;animation:iso-dash-slow var(--dur,6s) linear infinite}
@keyframes iso-pulse{0%,100%{opacity:var(--lo,.3)}50%{opacity:1}}
.iso-pulse{animation:iso-pulse var(--dur,2.8s) ease-in-out infinite;animation-delay:var(--delay,0s)}
@keyframes iso-rise{0%,100%{transform:translateY(0)}50%{transform:translateY(var(--rise,12px))}}
.iso-rise{animation:iso-rise var(--dur,5s) cubic-bezier(.45,0,.55,1) infinite;animation-delay:var(--delay,0s)}
@keyframes iso-ripple{0%{transform:scale(.25);opacity:0}15%{opacity:.9}100%{transform:scale(1);opacity:0}}
.iso-ripple{transform-box:view-box;transform-origin:0 0;animation:iso-ripple var(--dur,4.5s) ease-out infinite;animation-delay:var(--delay,0s)}
@keyframes iso-tilt{0%,100%{transform:rotate(calc(var(--tilt,4deg) * -1))}50%{transform:rotate(var(--tilt,4deg))}}
.iso-tilt{transform-box:view-box;transform-origin:0 0;animation:iso-tilt var(--dur,7s) ease-in-out infinite}
@keyframes iso-bob{0%,100%{transform:translateY(calc(var(--bob,6px) * -1))}50%{transform:translateY(var(--bob,6px))}}
.iso-bob{animation:iso-bob var(--dur,7s) ease-in-out infinite}
@keyframes iso-wave{0%,100%{transform:skewY(0deg) scaleX(1)}50%{transform:skewY(-6deg) scaleX(.94)}}
.iso-wave{transform-box:view-box;transform-origin:0 0;animation:iso-wave 3.2s ease-in-out infinite}
@keyframes iso-spin{to{transform:rotate(360deg)}}
.iso-spin{transform-box:view-box;transform-origin:0 0;animation:iso-spin var(--dur,18s) linear infinite}
@keyframes iso-draw{0%{stroke-dashoffset:var(--len);opacity:1}55%{stroke-dashoffset:0;opacity:1}85%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.iso-draw{stroke-dasharray:var(--len);stroke-dashoffset:var(--len);animation:iso-draw var(--dur,7s) cubic-bezier(.65,0,.35,1) infinite}
@keyframes iso-hit{0%,50%{opacity:0;transform:scale(.4)}60%{opacity:1}85%{opacity:0;transform:scale(1.6)}100%{opacity:0;transform:scale(1.6)}}
.iso-hit{transform-box:view-box;transform-origin:0 0;animation:iso-hit var(--dur,7s) ease-out infinite}
@keyframes iso-comet{to{stroke-dashoffset:calc(-1 * (var(--seg,30) + var(--gap,300)))}}
.iso-comet{stroke-dasharray:var(--seg,30) var(--gap,300);animation:iso-comet var(--dur,6s) linear infinite;animation-delay:var(--delay,0s)}
@keyframes iso-blink{0%,92%,100%{opacity:.25}95%{opacity:1}}
.iso-blink{animation:iso-blink var(--dur,3s) steps(1,end) infinite;animation-delay:var(--delay,0s)}
`}</style>
  );
}

/* ------------------------------------------------------------------
 * Lighting model (keep every illustration consistent):
 *  - Key light from the upper-left/back, so the top face is brightest,
 *    the front-left face is mid and the front-right face is darkest.
 *  - Shadows are cast toward the front-right (+x, slightly +y) and every
 *    object resting on the floor gets a tight ambient-occlusion contact.
 *  - Edges are never outlined uniformly: only the bevelled front edges of a
 *    top face catch a specular highlight, back edges get a faint rim light.
 * ------------------------------------------------------------------ */

/** Shadow offset (world units) per unit of object height. */
const SHADOW_DIR: readonly [number, number] = [0.62, 0.22];

/** Gradients + filters every illustration relies on. */
export function IsoDefs({ u }: { u: string }): ReactElement {
  return (
    <defs>
      {/* top faces: brighter toward the back corner (closest to the light) */}
      <linearGradient id={`${u}-top`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#4a4a55" />
        <stop offset="0.55" stopColor="#363640" />
        <stop offset="1" stopColor="#2a2a32" />
      </linearGradient>
      <linearGradient id={`${u}-top-lit`} x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#62626f" />
        <stop offset="0.5" stopColor="#474753" />
        <stop offset="1" stopColor="#34343d" />
      </linearGradient>
      {/* front-left faces: light falls off downward, AO pools at the base */}
      <linearGradient id={`${u}-left`} x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0" stopColor="#2f2f37" />
        <stop offset="0.65" stopColor="#212127" />
        <stop offset="1" stopColor="#141418" />
      </linearGradient>
      {/* front-right faces: in shade, faint bounce light near the top edge */}
      <linearGradient id={`${u}-right`} x1="0" y1="0" x2="-0.15" y2="1">
        <stop offset="0" stopColor="#1f1f25" />
        <stop offset="0.25" stopColor="#18181d" />
        <stop offset="1" stopColor="#0c0c0f" />
      </linearGradient>
      {/* cylinder wall: key light on the left, specular band, dark core, rim bounce */}
      <linearGradient id={`${u}-cyl`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#26262d" />
        <stop offset="0.16" stopColor="#3b3b45" />
        <stop offset="0.3" stopColor="#2b2b33" />
        <stop offset="0.7" stopColor="#141418" />
        <stop offset="0.93" stopColor="#0e0e11" />
        <stop offset="1" stopColor="#1b1b21" />
      </linearGradient>
      <linearGradient id={`${u}-cyl-ao`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.45" />
      </linearGradient>
      <radialGradient id={`${u}-disc`} cx="0.38" cy="0.3" r="0.85">
        <stop offset="0" stopColor="#4d4d58" />
        <stop offset="0.6" stopColor="#34343d" />
        <stop offset="1" stopColor="#26262d" />
      </radialGradient>
      <linearGradient id={`${u}-floor`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1c1c22" />
        <stop offset="1" stopColor="#0f0f13" />
      </linearGradient>
      <radialGradient id={`${u}-floor-fade`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.045" />
        <stop offset="0.6" stopColor="#ffffff" stopOpacity="0.018" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-floor-fade-mask`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.2" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-glow`}>
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-violet`}>
        <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#8b5cf6" stopOpacity="0.07" />
        <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-emerald`}>
        <stop offset="0" stopColor="#34d399" stopOpacity="0.24" />
        <stop offset="0.5" stopColor="#34d399" stopOpacity="0.07" />
        <stop offset="1" stopColor="#34d399" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-rose`}>
        <stop offset="0" stopColor="#f43f5e" stopOpacity="0.22" />
        <stop offset="0.5" stopColor="#f43f5e" stopOpacity="0.06" />
        <stop offset="1" stopColor="#f43f5e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-shadow`}>
        <stop offset="0" stopColor="#000" stopOpacity="0.7" />
        <stop offset="0.55" stopColor="#000" stopOpacity="0.3" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}-ao`}>
        <stop offset="0.6" stopColor="#000" stopOpacity="0.85" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${u}-chip`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#25252c" stopOpacity="0.96" />
        <stop offset="1" stopColor="#141418" stopOpacity="0.96" />
      </linearGradient>
      <filter id={`${u}-blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <filter id={`${u}-soft`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <filter id={`${u}-tight`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <filter id={`${u}-bloom`} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="1.6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** Root <svg> for an illustration: responsive, decorative, defs included. */
export function IsoSvg({
  u,
  viewBox,
  children,
  className,
  extraDefs,
}: {
  u: string;
  viewBox: string;
  children: ReactNode;
  className?: string;
  extraDefs?: ReactNode;
}): ReactElement {
  return (
    <svg
      viewBox={viewBox}
      className={className ?? 'h-full w-full'}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <IsoDefs u={u} />
      {extraDefs ? <defs>{extraDefs}</defs> : null}
      {children}
    </svg>
  );
}

/**
 * Soft shadow a box of height `h` casts on the plane it rests on (z), plus
 * a tight ambient-occlusion contact line hugging its footprint.
 */
export function CastShadow({
  u,
  x,
  y,
  z = 0,
  w,
  d,
  h,
  opacity = 1,
}: PrismSpec & { u: string; opacity?: number }): ReactElement {
  const x2 = x + w;
  const y2 = y + d;
  const len = Math.min(h, 90);
  const dx = len * SHADOW_DIR[0];
  const dy = len * SHADOW_DIR[1];
  const hull = pts(
    [x, y, z],
    [x2, y, z],
    [x2 + dx, y + dy, z],
    [x2 + dx, y2 + dy, z],
    [x + dx, y2 + dy, z],
    [x, y2, z],
  );
  const ao = pts(
    [x - 1.5, y - 1.5, z],
    [x2 + 2.5, y - 1.5, z],
    [x2 + 2.5, y2 + 2.5, z],
    [x - 1.5, y2 + 2.5, z],
  );
  return (
    <g opacity={opacity} pointerEvents="none">
      <polygon points={hull} fill="#000" opacity={0.42} filter={`url(#${u}-soft)`} />
      <polygon points={ao} fill="#000" opacity={0.75} filter={`url(#${u}-tight)`} />
    </g>
  );
}

/** Shaded axis-aligned box with bevelled, light-catching front edges. */
export function Prism({
  u,
  tone = 'default',
  topFill,
  edge,
  shadow,
  className,
  style,
  children,
  ...spec
}: PrismSpec & {
  u: string;
  tone?: Tone;
  topFill?: string;
  /** Rim-light colour for the back edges of the top face. */
  edge?: string;
  /** Cast + contact shadow. Defaults to true for boxes resting on z = 0. */
  shadow?: boolean;
  className?: string;
  style?: CSSVars;
  /** Extra decoration drawn after the faces (labels, LEDs…). */
  children?: ReactNode;
}): ReactElement {
  const f = prism(spec);
  const { x, y, z = 0, w, d, h } = spec;
  const x2 = x + w;
  const y2 = y + d;
  const z2 = z + h;
  const top = topFill ?? (tone === 'lit' ? `url(#${u}-top-lit)` : `url(#${u}-top)`);
  const withShadow = shadow ?? z === 0;
  const spec2 = tone === 'lit' ? 0.42 : 0.3;
  const [cx1, cy1] = iso(x2, y2, z2);
  const [cx2, cy2] = iso(x2, y2, z);
  return (
    <g className={className} style={style}>
      {withShadow ? <CastShadow u={u} x={x} y={y} z={z} w={w} d={d} h={h} /> : null}
      <polygon points={f.left} fill={`url(#${u}-left)`} />
      <polygon points={f.right} fill={`url(#${u}-right)`} opacity={tone === 'dark' ? 0.85 : 1} />
      <polygon points={f.top} fill={top} />
      {/* faint rim light on the far edges */}
      <polyline
        points={pts([x, y2, z2], [x, y, z2], [x2, y, z2])}
        stroke={edge ?? 'rgba(255,255,255,0.07)'}
        strokeWidth={0.6}
        strokeLinejoin="round"
        fill="none"
      />
      {h > 2 ? (
        <>
          {/* bevelled vertical corner: catches a little light near the top */}
          <line
            x1={cx1}
            y1={cy1}
            x2={cx2}
            y2={cy2}
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={0.6}
          />
          {/* hairline seam where the two shaded faces meet the floor */}
          <polyline
            points={pts([x, y2, z], [x2, y2, z], [x2, y, z])}
            stroke="rgba(0,0,0,0.5)"
            strokeWidth={0.8}
            fill="none"
          />
        </>
      ) : null}
      {/* specular bevel along the two near edges of the top face */}
      <polyline
        points={pts([x, y2, z2], [x2, y2, z2], [x2, y, z2])}
        stroke={`rgba(255,255,255,${spec2})`}
        strokeWidth={0.8}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      {children}
    </g>
  );
}

/** Vertical cylinder / disc with a specular band and bevelled top rim. */
export function Cylinder({
  u,
  x,
  y,
  z = 0,
  r,
  h,
  topFill,
  shadow,
  className,
  style,
  children,
}: {
  u: string;
  x: number;
  y: number;
  z?: number;
  r: number;
  h: number;
  topFill?: string;
  /** Contact + cast shadow. Defaults to true when resting on z = 0. */
  shadow?: boolean;
  className?: string;
  style?: CSSVars;
  children?: ReactNode;
}): ReactElement {
  const c = cylinder(x, y, z, r, h);
  const { cx, cy, rx, ry } = c.top;
  const withShadow = shadow ?? z === 0;
  const sh = isoEllipse(
    x + Math.min(h, 90) * SHADOW_DIR[0] * 0.5,
    y + Math.min(h, 90) * SHADOW_DIR[1] * 0.5,
    z,
    r * 1.08,
  );
  const ao = c.bottom;
  return (
    <g className={className} style={style}>
      {withShadow ? (
        <g pointerEvents="none">
          <ellipse
            cx={sh.cx}
            cy={sh.cy}
            rx={sh.rx * 1.12}
            ry={sh.ry * 1.12}
            fill="#000"
            opacity={0.4}
            filter={`url(#${u}-soft)`}
          />
          <ellipse
            cx={ao.cx}
            cy={ao.cy + 0.5}
            rx={ao.rx + 1.5}
            ry={ao.ry + 1}
            fill="#000"
            opacity={0.7}
            filter={`url(#${u}-tight)`}
          />
        </g>
      ) : null}
      <path d={c.side} fill={`url(#${u}-cyl)`} />
      {h > 3 ? <path d={c.side} fill={`url(#${u}-cyl-ao)`} /> : null}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={topFill ?? `url(#${u}-disc)`} />
      {/* far rim: faint; near rim: specular bevel */}
      <path
        d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={0.6}
      />
      <path
        d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`}
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      {children}
    </g>
  );
}

/** Soft contact shadow under an object, on the z=0 plane, cast toward the front-right. */
export function Shadow({
  x,
  y,
  r,
  u,
  opacity = 1,
}: {
  x: number;
  y: number;
  r: number;
  u: string;
  opacity?: number;
}): ReactElement {
  const core = isoEllipse(x, y, 0, r * 0.62);
  const cast = isoEllipse(x + r * 0.28, y + r * 0.1, 0, r);
  return (
    <g opacity={opacity} pointerEvents="none">
      <ellipse
        cx={cast.cx}
        cy={cast.cy}
        rx={cast.rx}
        ry={cast.ry}
        fill={`url(#${u}-shadow)`}
        opacity={0.75}
      />
      <ellipse
        cx={core.cx}
        cy={core.cy}
        rx={core.rx}
        ry={core.ry}
        fill={`url(#${u}-ao)`}
        opacity={0.6}
      />
    </g>
  );
}

/**
 * Subtle ground plane: a large iso diamond with a radial sheen so objects
 * have something to sit on. Optional fine grid that fades with distance.
 */
export function Floor({
  u,
  size,
  step = 0,
  cx = 0,
  cy = 0,
}: {
  u: string;
  /** Half-extent in world units. */
  size: number;
  /** Grid spacing in world units (0 = no grid). */
  step?: number;
  cx?: number;
  cy?: number;
}): ReactElement {
  const s = size;
  const diamond = pts(
    [cx - s, cy - s, 0],
    [cx + s, cy - s, 0],
    [cx + s, cy + s, 0],
    [cx - s, cy + s, 0],
  );
  const c = iso(cx, cy, 0);
  const lines: string[] = [];
  if (step > 0) {
    for (let i = -s; i <= s + 0.01; i += step) {
      lines.push(pts([cx + i, cy - s, 0], [cx + i, cy + s, 0]));
      lines.push(pts([cx - s, cy + i, 0], [cx + s, cy + i, 0]));
    }
  }
  const fadeId = `${u}-floor-mask-${Math.round(s)}`;
  return (
    <g pointerEvents="none">
      <mask
        id={fadeId}
        maskUnits="userSpaceOnUse"
        x={c[0] - s * 2}
        y={c[1] - s * 1.2}
        width={s * 4}
        height={s * 2.4}
      >
        <ellipse
          cx={c[0]}
          cy={c[1]}
          rx={s * 1.25}
          ry={s * 0.72}
          fill={`url(#${u}-floor-fade-mask)`}
        />
      </mask>
      <polygon points={diamond} fill={`url(#${u}-floor-fade)`} />
      {lines.length ? (
        <g mask={`url(#${fadeId})`} stroke="rgba(255,255,255,0.05)" strokeWidth={0.6}>
          {lines.map((p, i) => (
            <polyline key={i} points={p} />
          ))}
        </g>
      ) : null}
    </g>
  );
}

/** Radial spotlight / emissive bloom centred on a screen point. */
export function Glow({
  at,
  rx,
  ry,
  u,
  color = 'glow',
  className,
  style,
}: {
  at: Vec2;
  rx: number;
  ry?: number;
  u: string;
  color?: 'glow' | 'violet' | 'emerald' | 'rose';
  className?: string;
  style?: CSSVars;
}): ReactElement {
  return (
    <ellipse
      cx={at[0]}
      cy={at[1]}
      rx={rx}
      ry={ry ?? rx}
      fill={`url(#${u}-${color})`}
      className={className}
      style={style}
    />
  );
}

/** A small glowing packet that travels in a straight screen line from → to. */
export function Packet({
  from,
  to,
  dur = 3,
  delay = 0,
  color = '#ffffff',
  r = 2,
  u,
}: {
  from: Vec2;
  to: Vec2;
  dur?: number;
  delay?: number;
  color?: string;
  r?: number;
  u: string;
}): ReactElement {
  const style: CSSVars = {
    '--dx': `${to[0] - from[0]}px`,
    '--dy': `${to[1] - from[1]}px`,
    '--dur': `${dur}s`,
    '--delay': `${delay}s`,
    opacity: 0,
  };
  return (
    <g className="iso-travel" style={style}>
      <circle
        cx={from[0]}
        cy={from[1]}
        r={r * 2.6}
        fill={color}
        opacity={0.14}
        filter={`url(#${u}-blur)`}
      />
      <circle cx={from[0]} cy={from[1]} r={r} fill={color} />
      <circle cx={from[0] - r * 0.3} cy={from[1] - r * 0.3} r={r * 0.4} fill="#fff" opacity={0.8} />
    </g>
  );
}

/** Floating glass label chip in screen space (not projected). */
export function Chip({
  at,
  children,
  width: widthProp,
  accent,
  u,
  className,
  style,
}: {
  at: Vec2;
  children: ReactNode;
  /** Defaults to a width fitted to string children. */
  width?: number;
  accent?: string;
  /** Illustration id — enables the soft drop shadow + glass gradient. */
  u?: string;
  className?: string;
  style?: CSSVars;
}): ReactElement {
  const h = 22;
  const chars = typeof children === 'string' ? children.length : 8;
  const width = widthProp ?? Math.round(chars * 6.3 + (accent ? 36 : 26));
  const [x, y] = at;
  const left = x - width / 2;
  const topY = y - h / 2;
  return (
    <g className={className} style={style}>
      {u ? (
        <rect
          x={left + 3}
          y={topY + 5}
          width={width - 6}
          height={h}
          rx={h / 2}
          fill="#000"
          opacity={0.55}
          filter={`url(#${u}-soft)`}
        />
      ) : null}
      <rect
        x={left}
        y={topY}
        width={width}
        height={h}
        rx={h / 2}
        fill={u ? `url(#${u}-chip)` : 'rgba(22,22,27,0.94)'}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={0.75}
      />
      {/* top lip catching the light */}
      <path
        d={`M${left + h / 2} ${topY + 0.9} H${left + width - h / 2}`}
        stroke="rgba(255,255,255,0.2)"
        strokeWidth={0.75}
        strokeLinecap="round"
      />
      {accent ? (
        <>
          <circle cx={left + 11} cy={y} r={4.5} fill={accent} opacity={0.16} />
          <circle cx={left + 11} cy={y} r={2.3} fill={accent} />
        </>
      ) : null}
      <text
        x={accent ? x + 5 : x}
        y={y + 3.6}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={500}
        fontFamily="var(--font-mono, ui-monospace), ui-monospace, monospace"
        fill="rgba(244,244,245,0.9)"
        letterSpacing={0.1}
      >
        {children}
      </text>
    </g>
  );
}

export type { CSSVars };

export type { Tone } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
