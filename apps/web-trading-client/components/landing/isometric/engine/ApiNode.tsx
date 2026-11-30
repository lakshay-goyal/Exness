import { type ReactElement } from 'react';

import { Prism, PROFIT } from '../IsoKit';
import { Face, Led, N, Port, Screw, Seam } from './hardware';

/** Order API server: rack-style box with ports and status lights. */
export function ApiNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const h = 26;
  const x = cx - N;
  const y = cy - N;
  return (
    <g>
      <Prism u={u} x={x} y={y} w={N * 2} d={N * 2} h={h}>
        <Face plane="left" at={[x, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={10} />
          <Seam x={2.5} y={14.5} w={N * 2 - 5} h={9} />
          {[0, 1, 2, 3].map((k) => (
            <Port key={k} x={5.5 + k * 6.5} y={6} />
          ))}
          <g stroke="rgba(0,0,0,0.55)" strokeWidth={1}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${6 + k * 3.4} 17.5 V21`} />
            ))}
          </g>
        </Face>
        <Face plane="right" at={[x + N * 2, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={h - 5} />
          <Led u={u} x={6} y={7} color={PROFIT} dur={1.9} />
          <Led u={u} x={10.5} y={7} color="#ffffff" delay={0.6} dur={2.7} />
          <Screw x={N * 2 - 5} y={h - 5} />
        </Face>
      </Prism>
      <Prism u={u} x={x + 4} y={y + 4} z={h} w={N * 2 - 8} d={N * 2 - 8} h={2} tone="lit" />
    </g>
  );
}
