import { type ReactElement } from 'react';

import { type CSSVars, Cylinder, PROFIT } from '../IsoKit';
import { iso } from '../isometric';
import { N } from './hardware';

/** Convex: transactional store for balances + open positions (reloaded on boot). */
export function StateNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const r = N + 1;
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const z = k * 10;
        const [lx, ly] = iso(cx + r * 0.62, cy + r * 0.62, z + 4.5);
        return (
          <Cylinder key={k} u={u} x={cx} y={cy} z={z} r={r} h={8.5} shadow={k === 0}>
            <circle
              cx={lx}
              cy={ly}
              r={3.5}
              fill={k === 2 ? PROFIT : '#ffffff'}
              opacity={0.1}
              filter={`url(#${u}-tight)`}
            />
            <circle
              cx={lx}
              cy={ly}
              r={1}
              fill={k === 2 ? PROFIT : '#ffffff'}
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--delay': `${k * 0.9}s`, '--dur': '3.4s' } as CSSVars}
            />
          </Cylinder>
        );
      })}
    </g>
  );
}
