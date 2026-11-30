import { type ReactElement } from 'react';

import { iso, prism, type PrismSpec, pts } from '../isometric';
import { line } from './traces';

/** Box with explicit face fills (for metals that differ from the kit greys). */
export function Box({
  spec,
  top,
  left,
  right,
  spec2 = 0.45,
}: {
  spec: PrismSpec;
  top: string;
  left: string;
  right: string;
  spec2?: number;
}): ReactElement {
  const f = prism(spec);
  const { x, y, z = 0, w, d, h } = spec;
  return (
    <g>
      <polygon points={f.left} fill={left} />
      <polygon points={f.right} fill={right} />
      <polygon points={f.top} fill={top} />
      <polyline
        points={pts([x, y + d, z + h], [x, y, z + h], [x + w, y, z + h])}
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={0.5}
        fill="none"
      />
      <polyline
        points={pts([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y, z + h])}
        stroke={`rgba(255,255,255,${spec2})`}
        strokeWidth={0.7}
        strokeLinejoin="round"
        fill="none"
      />
      <line
        {...line(iso(x + w, y + d, z + h), iso(x + w, y + d, z))}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={0.5}
      />
    </g>
  );
}
