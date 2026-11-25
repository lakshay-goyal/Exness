/**
 * Tiny isometric projection kit (true isometric: 30° axes).
 *
 * World axes:  +x runs down-right, +y runs down-left, +z runs straight up.
 * The camera looks from the (+x, +y, +z) octant, so for any axis-aligned
 * prism the visible faces are: top (z = max), "left" (y = max, front-left)
 * and "right" (x = max, front-right). Light comes from the top-left, so
 * top is lightest, left is mid, right is darkest.
 */

export type Vec3 = readonly [x: number, y: number, z: number];
export type Vec2 = readonly [x: number, y: number];

export const COS30 = Math.cos(Math.PI / 6); // 0.866
export const SIN30 = 0.5;

const round = (n: number): number => Math.round(n * 100) / 100;

/** Project a world point to 2D screen space. */
export function iso(x: number, y: number, z = 0): Vec2 {
  return [round((x - y) * COS30), round((x + y) * SIN30 - z)];
}

/** Space-separated "x,y" list for <polygon points> / <polyline points>. */
export function pts(...points: Vec3[]): string {
  return points
    .map(([x, y, z]) => {
      const [px, py] = iso(x, y, z);
      return `${px},${py}`;
    })
    .join(' ');
}

/** SVG path "M … L …" through world points (open polyline). */
export function pathOf(points: Vec3[], close = false): string {
  const d = points
    .map(([x, y, z], i) => {
      const [px, py] = iso(x, y, z);
      return `${i === 0 ? 'M' : 'L'}${px} ${py}`;
    })
    .join(' ');
  return close ? `${d} Z` : d;
}

export interface PrismSpec {
  x: number;
  y: number;
  z?: number;
  /** extent along +x */
  w: number;
  /** extent along +y */
  d: number;
  /** extent along +z */
  h: number;
}

export interface PrismFaces {
  top: string;
  left: string;
  right: string;
  /** Silhouette (useful for shadows / clip paths). */
  outline: string;
}

/** Polygon point strings for the three visible faces of an axis-aligned box. */
export function prism({ x, y, z = 0, w, d, h }: PrismSpec): PrismFaces {
  const x2 = x + w;
  const y2 = y + d;
  const z2 = z + h;
  return {
    top: pts([x, y, z2], [x2, y, z2], [x2, y2, z2], [x, y2, z2]),
    left: pts([x, y2, z2], [x2, y2, z2], [x2, y2, z], [x, y2, z]),
    right: pts([x2, y, z2], [x2, y2, z2], [x2, y2, z], [x2, y, z]),
    outline: pts([x, y, z2], [x2, y, z2], [x2, y, z], [x2, y2, z], [x, y2, z], [x, y2, z2]),
  };
}

/** Axis-aligned ellipse that a horizontal circle of radius r projects to. */
export function isoEllipse(x: number, y: number, z: number, r: number): {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
} {
  const [cx, cy] = iso(x, y, z);
  return { cx, cy, rx: round(r * Math.SQRT2 * COS30), ry: round(r * Math.SQRT2 * SIN30) };
}

/** Vertical cylinder: side path (front half) plus top ellipse. */
export function cylinder(
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
): { side: string; top: { cx: number; cy: number; rx: number; ry: number }; bottom: { cx: number; cy: number; rx: number; ry: number } } {
  const bottom = isoEllipse(x, y, z, r);
  const top = isoEllipse(x, y, z + h, r);
  const { rx, ry } = bottom;
  const side =
    `M${round(top.cx - rx)} ${top.cy} L${round(bottom.cx - rx)} ${bottom.cy} ` +
    `A${rx} ${ry} 0 0 0 ${round(bottom.cx + rx)} ${bottom.cy} ` +
    `L${round(top.cx + rx)} ${top.cy} A${rx} ${ry} 0 0 1 ${round(top.cx - rx)} ${top.cy} Z`;
  return { side, top, bottom };
}

/**
 * SVG `matrix()` strings that map a flat 2D drawing (u, v) onto an
 * isometric plane anchored at a world point. Draw icons in normal SVG
 * units (v grows downwards) with the origin at the face's top-left.
 *  - top:   u → +x, v → +y         (lies on a horizontal face)
 *  - left:  u → +x, v → down (-z)  (front-left face, normal +y)
 *  - right: u → -y, v → down (-z)  (front-right face, normal +x)
 */
export function planeMatrix(plane: 'top' | 'left' | 'right', at: Vec3): string {
  const [ox, oy] = iso(at[0], at[1], at[2]);
  const c = round(COS30);
  const basis: Record<typeof plane, string> = {
    top: `${c} 0.5 ${-c} 0.5`,
    left: `${c} 0.5 0 1`,
    right: `${c} -0.5 0 1`,
  };
  return `matrix(${basis[plane]} ${ox} ${oy})`;
}

/** Screen-space delta for moving `dist` units along a world axis. */
export function axisDelta(axis: 'x' | 'y' | 'z', dist: number): Vec2 {
  if (axis === 'x') return [round(dist * COS30), round(dist * SIN30)];
  if (axis === 'y') return [round(-dist * COS30), round(dist * SIN30)];
  return [0, -dist];
}

/** Sanitise React's useId output for use inside url(#…) references. */
export function cleanId(id: string): string {
  return `iso${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
