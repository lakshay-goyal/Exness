'use client';

import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { cn } from '@/lib/utils';

/**
 * Animated ASCII field rendered on a <canvas>.
 *
 * Brightness of each cell comes from a layered sine "terrain", which is then
 * mapped onto a character ramp — giving the particle/dune look from the
 * references without shipping any image assets.
 *
 * variant:
 *  - "terrain": rolling dunes rising toward the bottom (hero / footer)
 *  - "field":   uniform drifting noise (section backdrops)
 *  - "wave":    single bright ridge across the middle (CTA bands)
 */
export type AsciiVariant = 'terrain' | 'field' | 'wave';

interface AsciiBackgroundProps {
  variant?: AsciiVariant;
  className?: string;
  /** Character cell size in CSS px. Larger = cheaper + chunkier. */
  cell?: number;
  /** 0..1 overall opacity multiplier for glyphs. */
  intensity?: number;
  /** Animation speed multiplier. 0 freezes the field. */
  speed?: number;
  /** Characters from darkest to brightest. */
  ramp?: string;
}

const DEFAULT_RAMP = ' .·:-=+*#%@';

export function AsciiBackground({
  variant = 'terrain',
  className,
  cell = 12,
  intensity = 0.55,
  speed = 1,
  ramp = DEFAULT_RAMP,
}: AsciiBackgroundProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let visible = true;
    let last = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      ctx.font = `${Math.round(cell * 0.92)}px var(--font-mono-face), ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };

    const field = (x: number, y: number, t: number): number => {
      // x,y normalised 0..1
      if (variant === 'field') {
        const v =
          Math.sin(x * 9 + t * 0.6) * 0.5 +
          Math.sin(y * 7 - t * 0.4) * 0.5 +
          Math.sin((x + y) * 13 + t * 0.9) * 0.35;
        return (v + 1.35) / 2.7;
      }
      if (variant === 'wave') {
        const ridge = 0.5 + Math.sin(x * 6 + t * 0.7) * 0.12 + Math.sin(x * 15 - t) * 0.03;
        const d = Math.abs(y - ridge);
        return Math.max(0, 1 - d * 5.5) * (0.65 + 0.35 * Math.sin(x * 40 + t * 2));
      }
      // terrain: several ridgelines, brighter + denser toward the bottom
      let v = 0;
      for (let i = 0; i < 4; i++) {
        const base = 0.42 + i * 0.15;
        const ridge =
          base +
          Math.sin(x * (3 + i * 1.7) + t * (0.25 + i * 0.08) + i) * 0.07 +
          Math.sin(x * (9 + i * 2.3) - t * 0.3) * 0.02;
        const d = y - ridge;
        if (d > -0.03) v += Math.exp(-Math.abs(d) * (16 - i * 2)) * (0.55 + i * 0.12);
      }
      const sparkle = Math.sin(x * 210 + y * 170 + t * 3) > 0.985 ? 0.6 : 0;
      return Math.min(1, v + sparkle * (y < 0.45 ? 1 : 0.2));
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      // ~30fps is plenty for this effect
      if (now - last < 33) return;
      last = now;
      const t = reduceMotion ? 0 : (now / 1000) * speed;
      ctx.clearRect(0, 0, width, height);
      const maxIdx = ramp.length - 1;
      for (let r = 0; r < rows; r++) {
        const ny = r / rows;
        for (let c = 0; c < cols; c++) {
          const nx = c / cols;
          const v = field(nx, ny, t);
          if (v < 0.08) continue;
          const idx = Math.min(maxIdx, Math.floor(v * maxIdx));
          const ch = ramp[idx];
          if (!ch || ch === ' ') continue;
          ctx.fillStyle = `rgba(255,255,255,${(0.12 + v * 0.88) * intensity})`;
          ctx.fillText(ch, c * cell + cell / 2, r * cell + cell / 2);
        }
      }
      if (reduceMotion) cancelAnimationFrame(raf);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(canvas);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [variant, cell, intensity, speed, ramp]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
