import { COS30, iso, type Vec2, type Vec3 } from '../isometric';

/* ------------------------------------------------------------------
 * A desk globe on a stand, drawn as a physical sphere:
 *  - opaque ocean shaded with an offset radial gradient, terminator and
 *    a faint bounce rim on the shadow side,
 *  - dot-matrix continents + graticule projected from real lat/lon and
 *    culled to the camera-facing hemisphere,
 *  - a half-meridian ring that correctly passes behind / in front of it.
 * ------------------------------------------------------------------ */

export const R = 68;

// sphere radius (world units)
export const RR = R + 8;

// meridian ring radius
export const CZ = 118;

// sphere centre height
export const SR = R * Math.SQRT2 * COS30;

// projected (screen) radius
export const D2R = Math.PI / 180;

const INV_SQRT3 = 1 / Math.sqrt(3);

/**
 * World azimuth for a longitude. The iso frame is mirrored relative to a
 * right-handed globe, so east must run toward -azimuth; lon≈40°E faces the
 * camera (azimuth 45°).
 */
const AZ0 = 85;

export const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Unit normal for a lat/lon on the globe (world frame, axis = +z). */
export function unit(lat: number, lon: number): Vec3 {
  const la = lat * D2R;
  const lo = (AZ0 - lon) * D2R;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}

/** How much a surface normal faces the camera (0 = limb, 1 = dead centre). */
export const facing = (n: Vec3): number => (n[0] + n[1] + n[2]) * INV_SQRT3;

/** Screen point for a direction from the sphere centre at distance `s`. */
export const proj = (n: Vec3, s = R): Vec2 => iso(n[0] * s, n[1] * s, CZ + n[2] * s);

export const [GX, GY] = iso(0, 0, CZ);

/** Points hidden by the opaque sphere: behind it and inside its silhouette. */
export function occluded(n: Vec3, s: number): boolean {
  if (facing(n) >= 0) return false;
  const [x, y] = proj(n, s);
  return Math.hypot(x - GX, y - GY) < SR - 0.5;
}

/** Turn a sampled polyline into SVG path runs, skipping hidden samples. */
export function visibleRuns(samples: { p: Vec2; vis: boolean }[], closed: boolean): string {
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
