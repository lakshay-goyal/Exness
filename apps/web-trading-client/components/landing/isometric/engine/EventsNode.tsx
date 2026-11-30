import { type ReactElement } from 'react';

import { type CSSVars, Prism, VIOLET } from '../IsoKit';
import { pathOf } from '../isometric';
import { N } from './hardware';

/** Outbound event stream: stacked log entries lighting up as they're appended. */
export function EventsNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const x = cx - N;
  const y = cy - N;
  return (
    <g>
      <Prism u={u} x={x - 2} y={y - 2} w={N * 2 + 4} d={N * 2 + 4} h={4} />
      {[0, 1, 2, 3].map((k) => {
        const z = 5 + k * 6.5;
        return (
          <Prism
            key={k}
            u={u}
            x={x}
            y={y}
            z={z}
            w={N * 2}
            d={N * 2}
            h={5}
            tone={k === 3 ? 'lit' : 'default'}
          >
            <path
              d={pathOf([
                [x + 4, cy + N, z + 2.5],
                [x + 14 + ((k * 7) % 12), cy + N, z + 2.5],
              ])}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={0.9}
              strokeLinecap="round"
            />
            <path
              d={pathOf([
                [x + N * 2, cy + N - 4, z + 2.5],
                [x + N * 2, cy + N - 9, z + 2.5],
              ])}
              stroke={VIOLET}
              strokeWidth={1.2}
              strokeLinecap="round"
              filter={`url(#${u}-bloom)`}
              className="iso-blink"
              style={{ '--delay': `${k * 0.6}s`, '--dur': '2.4s' } as CSSVars}
            />
          </Prism>
        );
      })}
    </g>
  );
}
