import { type ReactElement } from 'react';

import { type CSSVars, Cylinder, PROFIT } from '../IsoKit';
import { iso } from '../isometric';
import { PG_R } from './layout';

/** PostgreSQL: a two-platter database cylinder. */
export function PgNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const z = k * 9;
        const [lx, ly] = iso(cx + PG_R * 0.62, cy + PG_R * 0.62, z + 4);
        return (
          <Cylinder key={k} u={u} x={cx} y={cy} z={z} r={PG_R} h={7.5} shadow={k === 0}>
            <circle
              cx={lx}
              cy={ly}
              r={3.2}
              fill={k === 2 ? PROFIT : '#ffffff'}
              opacity={0.1}
              filter={`url(#${u}-tight)`}
            />
            <circle
              cx={lx}
              cy={ly}
              r={0.9}
              fill={k === 2 ? PROFIT : '#ffffff'}
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--delay': `${k * 0.9}s`, '--dur': '3.2s' } as CSSVars}
            />
          </Cylinder>
        );
      })}
    </g>
  );
}
