export interface ParticleWaveProps {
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

export interface Particle {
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
