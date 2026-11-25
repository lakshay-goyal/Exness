'use client';

import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

/**
 * Generative line-art terrain on a <canvas> — contour scanlines + stipple.
 *
 * A heightfield (a ridged-noise mountain massif rising out of soft rolling
 * hills) is sampled as horizontal scanlines receding into the distance. Rows
 * are painted back-to-front; each one first erases the area beneath it, so
 * nearer ridges occlude farther ones on any background (the classic
 * "Unknown Pleasures" technique). Lines are brighter on faces that catch the
 * key light, and lit faces get a stipple of fine dots, which gives the
 * etched / point-cloud look. Faint vertical dotted guides sit behind it.
 *
 * Motion is deliberately subtle: the foreground lines flow, a soft light
 * sweep crosses the range, dots shimmer, and the pointer acts as a torch.
 */

interface LineTerrainProps {
  className?: string;
  /** Screen x (0..1) the main peak sits at. */
  peakX?: number;
  /** Peak height multiplier. */
  peakHeight?: number;
  /** Screen y (0..1) of the horizon. */
  horizon?: number;
  /** Number of scanlines (more = denser contour look). */
  lines?: number;
  /** Draw the vertical dotted guides. */
  guides?: boolean;
  /** Pointer acts as a torch over the terrain. */
  interactive?: boolean;
  /** Overall opacity multiplier. */
  intensity?: number;
  /** Noise seed (changes the mountain's shape). */
  seed?: number;
}

/* ---------------- deterministic value noise ---------------- */

function makeNoise(seed: number): (x: number, y: number) => number {
  let s = seed >>> 0 || 1;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    perm[i] = i;
    vals[i] = rand() * 2 - 1;
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = perm[i] ?? 0;
    perm[i] = perm[j] ?? 0;
    perm[j] = a;
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i] ?? 0;
  const h = (ix: number, iy: number): number =>
    vals[perm[(ix & 255) + (perm[iy & 255] ?? 0)] ?? 0] ?? 0;
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = h(ix, iy);
    const b = h(ix + 1, iy);
    const c = h(ix, iy + 1);
    const d = h(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
}

export function LineTerrain({
  className,
  peakX = 0.62,
  peakHeight = 1,
  horizon = 0.56,
  lines = 96,
  guides = true,
  interactive = true,
  intensity = 1,
  seed = 7,
}: LineTerrainProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const noise = makeNoise(seed);

    const ridged = (x: number, y: number): number => {
      let sum = 0;
      let amp = 0.55;
      let freq = 1;
      let weight = 1;
      for (let o = 0; o < 5; o++) {
        let n = 1 - Math.abs(noise(x * freq + o * 17.3, y * freq - o * 9.1));
        n *= n;
        n *= weight;
        weight = Math.min(1, n * 1.6);
        sum += n * amp;
        amp *= 0.5;
        freq *= 2.03;
      }
      return sum;
    };
    const fbm = (x: number, y: number): number =>
      noise(x, y) * 0.6 + noise(x * 2.1 + 5.2, y * 2.1 - 1.7) * 0.28 + noise(x * 4.3 - 3.1, y * 4.3 + 8.4) * 0.12;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let visible = true;

    // per-row samples (static terrain cached on resize)
    let nx = 0;
    let rowZ = new Float32Array(0);
    let rowX: Float32Array[] = [];
    let rowH: Float32Array[] = [];
    let rowLit: Float32Array[] = [];

    const pointer = { x: -9999, y: -9999, a: 0, target: 0 };

    const camH = 1.05;
    const zNear = 1.1;
    const zFar = 30;

    const focal = (): number => Math.max(width * 0.55, height);

    const terrainAt = (x: number, z: number, px: number): number => {
      // main massif: ridged noise under a soft elliptical envelope
      const dx = (x - px) / 5.2;
      const dz = (z - 10.5) / 4.6;
      const env = Math.exp(-(dx * dx + dz * dz));
      const r = Math.sqrt(dx * dx + dz * dz);
      const summit = Math.exp(-r * 2.4) * 1.6; // a sharp central peak
      const massif =
        (Math.pow(env, 1.1) * (0.2 + 1.7 * ridged(x * 0.25 + 3.1, z * 0.25 - 1.4)) * 3.6 + summit * env) * peakHeight;
      // secondary range off to the side for depth
      const dx2 = (x - px + 9.5) / 4.2;
      const dz2 = (z - 15) / 4;
      const env2 = Math.exp(-(dx2 * dx2 + dz2 * dz2));
      const range2 = env2 * (0.2 + ridged(x * 0.27 - 7.7, z * 0.27 + 2.2)) * 2.1 * peakHeight;
      // rolling foothills everywhere else
      const hills = (fbm(x * 0.11, z * 0.11) * 0.5 + 0.35) * 0.75;
      return massif + range2 + hills;
    };

    const build = () => {
      const f = focal();
      const n = Math.max(24, Math.min(400, lines));
      nx = Math.min(360, Math.max(120, Math.round(width / 4.5)));
      rowZ = new Float32Array(n);
      rowX = [];
      rowH = [];
      rowLit = [];
      const peakWorldX = ((peakX - 0.5) * width) / f * 10.5;
      // light from the upper-left, slightly in front
      const L = [-0.62, 0.66, -0.42];
      const Ll = Math.hypot(L[0] ?? 0, L[1] ?? 0, L[2] ?? 0);
      const Lx = (L[0] ?? 0) / Ll;
      const Ly = (L[1] ?? 0) / Ll;
      const Lz = (L[2] ?? 0) / Ll;
      const e = 0.06;
      for (let k = 0; k < n; k++) {
        const z = zNear * Math.pow(zFar / zNear, k / (n - 1));
        rowZ[k] = z;
        const half = (width / 2 / f) * z * 1.08;
        const xs = new Float32Array(nx);
        const hs = new Float32Array(nx);
        const lit = new Float32Array(nx);
        for (let i = 0; i < nx; i++) {
          const x = -half + (2 * half * i) / (nx - 1);
          xs[i] = x;
          const h = terrainAt(x, z, peakWorldX);
          hs[i] = h;
          const hx = terrainAt(x + e * z * 0.3, z, peakWorldX);
          const hz = terrainAt(x, z + e * z * 0.3, peakWorldX);
          const ddx = (hx - h) / (e * z * 0.3);
          const ddz = (hz - h) / (e * z * 0.3);
          const nX = -ddx;
          const nY = 1;
          const nZ = -ddz;
          const nl = Math.hypot(nX, nY, nZ);
          lit[i] = Math.max(0, (nX * Lx + nY * Ly + nZ * Lz) / nl);
        }
        rowX.push(xs);
        rowH.push(hs);
        rowLit.push(lit);
      }
    };


    const sx = new Float32Array(400);
    const sy = new Float32Array(400);
    const DOT_BUCKETS = 6;
    const LINE_BUCKETS = 5;
    /** Rows nearer than this flow every frame; the rest is cached. */
    const FLOW_Z = 2.8;
    let flowRows = 0;

    // cached layers: the static range, and a brighter copy revealed by the sweep / torch
    let baseLayer: HTMLCanvasElement | null = null;
    let hiLayer: HTMLCanvasElement | null = null;

    const drawGuides = (g: CanvasRenderingContext2D, yH: number) => {
      if (!guides) return;
      const step = Math.max(56, Math.round(width / 22));
      const top = height * 0.12;
      const bottom = yH + height * 0.06;
      g.fillStyle = `rgba(255,255,255,${(0.16 * intensity).toFixed(3)})`;
      g.beginPath();
      for (let gx = step / 2; gx < width; gx += step) {
        const x = Math.round(gx);
        for (let gy = top; gy < bottom; gy += 7) g.rect(x, gy, 1, 1);
        g.rect(x - 1, top - 1, 3, 3);
      }
      g.fill();
    };

    /** Paint rows [from, to) back-to-front into `g`. `hi` = brightened variant. */
    const paintRows = (g: CanvasRenderingContext2D, from: number, to: number, t: number, hi: boolean) => {
      const f = focal();
      const yH = height * horizon;
      for (let k = to - 1; k >= from; k--) {
        const z = rowZ[k] ?? 1;
        const xs = rowX[k];
        const hs = rowH[k];
        const lit = rowLit[k];
        if (!xs || !hs || !lit) continue;
        const fog = Math.exp(-(z - zNear) * 0.04);
        const flow = z < FLOW_Z ? (1 - z / FLOW_Z) * 0.22 : 0;

        for (let i = 0; i < nx; i++) {
          const x = xs[i] ?? 0;
          let h = hs[i] ?? 0;
          if (flow > 0) h += Math.sin(x * 0.7 + t * 0.55 + z * 1.3) * flow + Math.sin(x * 1.7 - t * 0.4) * flow * 0.4;
          sx[i] = width / 2 + (x / z) * f;
          sy[i] = yH + ((camH - h) / z) * f * 0.55;
        }

        // occlude everything behind this ridge line
        g.beginPath();
        g.moveTo(sx[0] ?? 0, height + 2);
        for (let i = 0; i < nx; i++) g.lineTo(sx[i] ?? 0, sy[i] ?? 0);
        g.lineTo(sx[nx - 1] ?? width, height + 2);
        g.closePath();
        // erase (rather than paint) so it works on any background
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        g.fill();
        g.globalCompositeOperation = 'source-over';

        // the line itself, batched into brightness buckets
        g.lineWidth = z < 4 ? 1 : 0.8;
        for (let bkt = 0; bkt < LINE_BUCKETS; bkt++) {
          g.beginPath();
          let open = false;
          let any = false;
          for (let i = 1; i < nx; i++) {
            const l = ((lit[i] ?? 0) + (lit[i - 1] ?? 0)) / 2;
            const bb = Math.min(LINE_BUCKETS - 1, Math.floor(Math.pow(l, 1.35) * LINE_BUCKETS));
            if (bb !== bkt) {
              open = false;
              continue;
            }
            if (!open) {
              g.moveTo(sx[i - 1] ?? 0, sy[i - 1] ?? 0);
              open = true;
            }
            g.lineTo(sx[i] ?? 0, sy[i] ?? 0);
            any = true;
          }
          if (!any) continue;
          let a = (0.07 + 0.93 * Math.pow((bkt + 0.5) / LINE_BUCKETS, 1.45)) * fog * intensity;
          if (hi) a = Math.min(1, a * 1.9 + 0.12);
          g.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          g.stroke();
        }

        // stipple on lit faces, batched by alpha
        const size = z < 5 ? 1.6 : z < 12 ? 1.25 : 1;
        const thresh = hi ? 0.12 : 0.3;
        for (let bkt = 0; bkt < DOT_BUCKETS; bkt++) {
          g.beginPath();
          let any = false;
          for (let i = 0; i < nx; i++) {
            const l = lit[i] ?? 0;
            const glow = l * l * 1.15;
            if (glow < thresh) continue;
            const a = Math.min(1, (glow - thresh * 0.8) * 1.4 * fog);
            if (Math.min(DOT_BUCKETS - 1, Math.floor(a * DOT_BUCKETS)) !== bkt) continue;
            g.rect((sx[i] ?? 0) - size / 2, (sy[i] ?? 0) - size / 2, size, size);
            any = true;
          }
          if (!any) continue;
          const a = ((bkt + 0.5) / DOT_BUCKETS) * intensity * (hi ? 1 : 0.85);
          g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          g.fill();
        }
      }
    };

    const makeLayer = (): HTMLCanvasElement | null => {
      const c = document.createElement('canvas');
      c.width = canvas.width;
      c.height = canvas.height;
      const g = c.getContext('2d');
      if (!g) return null;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return c;
    };

    const renderStatic = () => {
      flowRows = 0;
      while (flowRows < rowZ.length && (rowZ[flowRows] ?? 99) < FLOW_Z) flowRows++;
      const yH = height * horizon;
      baseLayer = makeLayer();
      hiLayer = makeLayer();
      const bctx = baseLayer?.getContext('2d');
      const hctx = hiLayer?.getContext('2d');
      if (bctx) {
        drawGuides(bctx, yH);
        paintRows(bctx, flowRows, rowZ.length, 0, false);
      }
      if (hctx) paintRows(hctx, flowRows, rowZ.length, 0, true);
    };

    /** Reveal the highlight layer through a few nested, fading clip shapes. */
    const reveal = (shape: (g: CanvasRenderingContext2D, scale: number) => void, strength: number) => {
      if (!hiLayer || strength <= 0.01) return;
      const steps: Array<[number, number]> = [
        [1, 0.22],
        [0.62, 0.3],
        [0.32, 0.38],
      ];
      for (const [scale, a] of steps) {
        ctx.save();
        ctx.beginPath();
        shape(ctx, scale);
        ctx.clip();
        ctx.globalAlpha = a * strength;
        ctx.drawImage(hiLayer, 0, 0, width, height);
        ctx.restore();
      }
    };

    const draw = (now: number): void => {
      const t = reduceMotion ? 0 : now / 1000;
      pointer.a += (pointer.target - pointer.a) * 0.1;

      ctx.clearRect(0, 0, width, height);
      if (baseLayer) ctx.drawImage(baseLayer, 0, 0, width, height);

      if (!reduceMotion) {
        // a soft light sweep crossing the range
        const sweepX = ((t * 80) % (width + 700)) - 350;
        reveal((g, s) => g.rect(sweepX - 170 * s, 0, 340 * s, height), 1);
        // pointer torch
        reveal((g, s) => g.arc(pointer.x, pointer.y, 170 * s, 0, Math.PI * 2), pointer.a);
      }

      // flowing foreground rows, drawn live on top
      paintRows(ctx, 0, flowRows, t, false);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      renderStatic();
      draw(reduceMotion ? 0 : performance.now());
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (now - last < 33) return;
      last = now;
      draw(now);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.target = 1;
    };
    const onLeave = () => {
      pointer.target = 0;
    };

    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    resize();
    ro = new ResizeObserver(resize);
    ro.observe(canvas);
    io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(canvas);
    if (!reduceMotion) raf = requestAnimationFrame(loop);

    const host = canvas.parentElement;
    if (interactive && host && !reduceMotion) {
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      if (host) {
        host.removeEventListener('pointermove', onMove);
        host.removeEventListener('pointerleave', onLeave);
      }
    };
  }, [peakX, peakHeight, horizon, lines, guides, interactive, intensity, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
