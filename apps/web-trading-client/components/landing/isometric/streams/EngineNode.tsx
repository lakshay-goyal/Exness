import { type ReactElement } from 'react';

import { Prism, PROFIT } from '../IsoKit';
import { Face, Led, Port, Seam } from './hardware';
import { N } from './layout';

/** Matching engine (producer): two blades and a glass top with its core light. */
export function EngineNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const x = cx - N;
  const y = cy - N;
  const tiers = [0, 1];
  const topZ = 4 + 2 * 14 + 2;
  return (
    <g>
      <Prism u={u} x={x - 3} y={y - 3} w={N * 2 + 6} d={N * 2 + 6} h={4} />
      {tiers.map((k) => {
        const z = 4 + 2 + k * 14;
        return (
          <g key={k}>
            <Prism
              u={u}
              x={x + 2}
              y={y + 2}
              z={z - 2}
              w={N * 2 - 4}
              d={N * 2 - 4}
              h={2}
              tone="dark"
            />
            <Prism
              u={u}
              x={x}
              y={y}
              z={z}
              w={N * 2}
              d={N * 2}
              h={12}
              tone={k === 1 ? 'lit' : 'default'}
            >
              <Face plane="left" at={[x, cy + N, z + 12]}>
                <Seam x={2} y={2} w={N * 2 - 4} h={8} />
                <g stroke="rgba(0,0,0,0.6)" strokeWidth={1}>
                  {[0, 1, 2, 3, 4].map((v) => (
                    <path key={v} d={`M${6 + v * 3.2} 4.5 V8`} />
                  ))}
                </g>
              </Face>
              <Face plane="right" at={[x + N * 2, cy + N, z + 12]}>
                <Led
                  u={u}
                  x={6}
                  y={6}
                  color={k === 0 ? PROFIT : '#ffffff'}
                  delay={k * 0.8}
                  dur={2.2 + k * 0.5}
                />
                <Port x={14} y={4.5} />
                <Port x={21} y={4.5} />
              </Face>
            </Prism>
          </g>
        );
      })}
      <Face plane="top" at={[x, y, topZ]}>
        <rect
          x={4}
          y={4}
          width={N * 2 - 8}
          height={N * 2 - 8}
          rx={2}
          fill={`url(#${u}-glass)`}
          stroke="rgba(0,0,0,0.7)"
          strokeWidth={0.8}
        />
        <circle cx={N} cy={N} r={13} fill={`url(#${u}-violet)`} />
        <circle
          cx={N}
          cy={N}
          r={9}
          stroke="#c4b5fd"
          strokeOpacity={0.5}
          strokeWidth={0.8}
          strokeDasharray="6 3 1.5 3"
        />
        <circle cx={N} cy={N} r={2.6} fill="#ede9fe" filter={`url(#${u}-bloom)`} />
      </Face>
    </g>
  );
}
