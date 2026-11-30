import { type ReactElement } from 'react';

import { Prism, PROFIT } from '../IsoKit';
import { Face, Led, Port, Seam } from './hardware';
import { WN } from './layout';

/** DBstorage worker (consumer group member). */
export function WorkerNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const h = 20;
  const x = cx - WN;
  const y = cy - WN;
  return (
    <g>
      <Prism u={u} x={x} y={y} w={WN * 2} d={WN * 2} h={h}>
        <Face plane="left" at={[x, cy + WN, h]}>
          <Seam x={2} y={2} w={WN * 2 - 4} h={h - 4} />
          {[0, 1, 2].map((k) => (
            <Port key={k} x={5 + k * 6.5} y={5} />
          ))}
          <g stroke="rgba(0,0,0,0.55)" strokeWidth={1}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M${5.5 + k * 3.3} 11 V16`} />
            ))}
          </g>
        </Face>
        <Face plane="right" at={[x + WN * 2, cy + WN, h]}>
          <Seam x={2} y={2} w={WN * 2 - 4} h={h - 4} />
          <Led u={u} x={6} y={7} color={PROFIT} dur={1.9} />
          <Led u={u} x={10.5} y={7} color="#ffffff" delay={0.6} dur={2.7} />
        </Face>
      </Prism>
      <Prism u={u} x={x + 3} y={y + 3} z={h} w={WN * 2 - 6} d={WN * 2 - 6} h={2} tone="lit" />
    </g>
  );
}
