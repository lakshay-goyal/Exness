export interface LineTerrainProps {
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
