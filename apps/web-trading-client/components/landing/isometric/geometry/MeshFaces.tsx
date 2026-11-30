import type { Face } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement } from 'react';

import { pts } from '../isometric';

/** Painter-sorted facets. Each facet is stroked in its own colour to hide AA seams. */
export function MeshFaces({ faces, overlay }: { faces: Face[]; overlay?: string }): ReactElement {
  const sorted = [...faces].sort((a, b) => a.d - b.d);
  return (
    <g strokeLinejoin="round">
      {sorted.map((f, i) => (
        <polygon key={i} points={pts(...f.p)} fill={f.fill} stroke={f.fill} strokeWidth={0.45} />
      ))}
      {overlay
        ? sorted.map((f, i) => <polygon key={`o${i}`} points={pts(...f.p)} fill={overlay} />)
        : null}
    </g>
  );
}
