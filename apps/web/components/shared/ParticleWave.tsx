'use client';

import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

/**
 * Particle "data wave" on a <canvas>.
 *
 * A few twisting ribbons of fine dots flow across the canvas like a price
 * series drawn as a point cloud. Each ribbon has a width that follows
 * cos(twist), so it visibly turns over in 3D: where it faces the viewer the
 * dots spread out and glow, where it is edge-on they compress into a bright
 * seam. Behind it sit evenly spaced vertical dotted guides with end caps,
 * like the time axis of a chart.
 */

interface ParticleWaveProps {
  className?: string;
  /** Screen y (0..1) of the wave's centre line. */
  center?: number;
  /** Vertical amplitude as a fraction of height. */
  amplitude?: number;
  /** Particle density multiplier. */
  density?: number;
  /** Draw the vertical dotted guides. */
  guides?: boolean;
  /** Overall opacity multiplier. */
  intensity?: number;
}

interface Particle {
  /** position along the wave, 0..1 */
  u: number;
  /** position across the ribbon, -1..1 */
  w: number;
  /** which ribbon */
  band: number;
  /** per-particle jitter + twinkle phase */
  j: number;
  ph: number;
}

const BANDS = [
  { amp: 1, freq: 1.15, speed: 0.16, phase: 0, width: 0.09, twist: 2.3, weight: 1 },
  { amp: 0.75, freq: 1.6, speed: -0.12, phase: 1.9, width: 0.05, twist: 3.1, weight: 0.55 },
  { amp: 0.55, freq: 2.3, speed: 0.21, phase: 4.1, width: 0.035, twist: 4.2, weight: 0.35 },
];

export function ParticleWave({
  className,
  center = 0.56,
  amplitude = 0.13,
  density = 1,
  guides = true,
  intensity = 1,
}: ParticleWaveProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let particles: Particle[] = [];

    // deterministic PRNG so every load looks the same
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;

    const build = () => {
      seed = 1337;
      const count = Math.min(9000, Math.round(((width * height) / 260) * density));
      particles = [];
      for (let i = 0; i < count; i++) {
        const r = rand();
        const band = r < 0.6 ? 0 : r < 0.85 ? 1 : 2;
        particles.push({ u: rand(), w: Math.max(-1, Math.min(1, gauss())), band, j: gauss(), ph: rand() * Math.PI * 2 });
      }
    };

    const BUCKETS = 8;
    const bx: number[][] = Array.from({ length: BUCKETS }, () => []);

    const draw = (now: number): void => {
      const t = reduceMotion ? 0 : now / 1000;
      ctx.clearRect(0, 0, width, height);

      // vertical dotted guides with caps (chart time axis)
      if (guides) {
        const step = Math.max(40, Math.round(width / 26));
        const top = height * 0.14;
        const bottom = height * 0.9;
        ctx.fillStyle = `rgba(255,255,255,${(0.14 * intensity).toFixed(3)})`;
        ctx.beginPath();
        for (let gx = step / 2; gx < width; gx += step) {
          const x = Math.round(gx);
          for (let gy = top; gy < bottom; gy += 5) ctx.rect(x, gy, 1, 1);
        }
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${(0.45 * intensity).toFixed(3)})`;
        ctx.beginPath();
        for (let gx = step / 2; gx < width; gx += step) {
          const x = Math.round(gx);
          ctx.rect(x - 1, top - 1, 2.5, 2.5);
          ctx.rect(x - 1, bottom - 1, 2.5, 2.5);
        }
        ctx.fill();
      }

      for (const b of bx) b.length = 0;
      const cy = height * center;
      const A = height * amplitude;

      for (const p of particles) {
        const band = BANDS[p.band];
        if (!band) continue;
        const u = p.u;
        const x = u * (width + 40) - 20;
        const ang = u * Math.PI * 2 * band.freq + t * band.speed * 2 + band.phase;
        const yc =
          cy +
          A * band.amp * (Math.sin(ang) * 0.75 + Math.sin(ang * 2.3 + 1.1) * 0.25) +
          A * 0.18 * Math.sin(u * 19 + t * 0.4 + p.band);
        const tw = u * Math.PI * band.twist + t * 0.35 + band.phase;
        const cosT = Math.cos(tw);
        const halfW = height * band.width * (0.25 + 0.75 * Math.abs(cosT));
        const y = yc + p.w * halfW + p.j * 2.2;
        // facing the viewer = brighter; the near edge of the ribbon glows a bit more
        const facing = 0.35 + 0.65 * Math.abs(cosT);
        const edge = 1 - Math.abs(p.w) * 0.55;
        const twinkle = 0.8 + 0.2 * Math.sin(t * 2 + p.ph);
        const fadeX = Math.min(1, u * 6, (1 - u) * 6);
        const a = facing * edge * twinkle * fadeX * band.weight * intensity;
        if (a < 0.06) continue;
        const k = Math.min(BUCKETS - 1, Math.floor(a * BUCKETS));
        bx[k]?.push(x, y);
      }

      for (let k = 0; k < BUCKETS; k++) {
        const arr = bx[k];
        if (!arr || arr.length === 0) continue;
        const a = (k + 0.5) / BUCKETS;
        const size = k >= 5 ? 1.6 : 1.2;
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.beginPath();
        for (let i = 0; i < arr.length; i += 2) ctx.rect((arr[i] ?? 0) - size / 2, (arr[i + 1] ?? 0) - size / 2, size, size);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw(reduceMotion ? 0 : performance.now());
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (now - last < 33) return;
      last = now;
      draw(now);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(canvas);
    if (!reduceMotion) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [center, amplitude, density, guides, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
