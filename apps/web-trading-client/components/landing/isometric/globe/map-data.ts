import type {
  Dot,
  Layout,
  LonLat,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoGlobe';

import { type Vec2, type Vec3 } from '../isometric';
import { D2R, facing, occluded, proj, R, r2, unit, visibleRuns } from './coordinates';
import { inPoly, LAND } from './land';

/** Camera-facing land dots, computed once at module load. */
export const DOTS: Dot[] = (() => {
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
export const GRATICULE: string = (() => {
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

export const HUBS: Record<string, LonLat> = {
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

export const ROUTES = [
  arc(HUBS.london ?? [0, 0], HUBS.dubai ?? [0, 0]),
  arc(HUBS.dubai ?? [0, 0], HUBS.singapore ?? [0, 0]),
  arc(HUBS.frankfurt ?? [0, 0], HUBS.mumbai ?? [0, 0]),
  arc(HUBS.lagos ?? [0, 0], HUBS.london ?? [0, 0]),
];

export const CHIPS: Record<Layout, { btc: Vec2; eth: Vec2; sol: Vec2 }> = {
  tall: { btc: [-84, -262], eth: [84, -230], sol: [-92, -52] },
  wide: { btc: [-138, -176], eth: [140, -138], sol: [-134, -76] },
};
