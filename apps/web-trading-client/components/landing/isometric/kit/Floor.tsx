import type { ReactElement } from 'react';

import { iso, pts } from '../isometric';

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
