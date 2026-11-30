import type { ReactElement } from 'react';

import { type PrismSpec, pts } from '../isometric';
import { SHADOW_DIR } from './IsoDefs';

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
