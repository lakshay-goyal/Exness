import type { CSSVars } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
import type { ReactElement } from 'react';

import { type Vec2 } from '../isometric';

/** A small glowing packet that travels in a straight screen line from → to. */
export function Packet({
  from,
  to,
  dur = 3,
  delay = 0,
  color = '#ffffff',
  r = 2,
  u,
}: {
  from: Vec2;
  to: Vec2;
  dur?: number;
  delay?: number;
  color?: string;
  r?: number;
  u: string;
}): ReactElement {
  const style: CSSVars = {
    '--dx': `${to[0] - from[0]}px`,
    '--dy': `${to[1] - from[1]}px`,
    '--dur': `${dur}s`,
    '--delay': `${delay}s`,
    opacity: 0,
  };
  return (
    <g className="iso-travel" style={style}>
      <circle
        cx={from[0]}
        cy={from[1]}
        r={r * 2.6}
        fill={color}
        opacity={0.14}
        filter={`url(#${u}-blur)`}
      />
      <circle cx={from[0]} cy={from[1]} r={r} fill={color} />
      <circle cx={from[0] - r * 0.3} cy={from[1] - r * 0.3} r={r * 0.4} fill="#fff" opacity={0.8} />
    </g>
  );
}
