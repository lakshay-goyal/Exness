import { type ReactElement } from 'react';

import { type CSSVars, Cylinder, Prism, PROFIT } from '../IsoKit';
import { iso, pathOf } from '../isometric';
import { AMBER, Face, Led, N, Port, Seam } from './hardware';

/** Binance bookTicker WebSocket ingest: box with a tiny live screen and an antenna. */
export function FeedNode({ u, c }: { u: string; c: [number, number] }): ReactElement {
  const [cx, cy] = c;
  const h = 22;
  const x = cx - N;
  const y = cy - N;
  const spark = [9, 6, 7.5, 4.5, 5.5, 2.8, 3.6];
  return (
    <g>
      <Prism u={u} x={x} y={y} w={N * 2} d={N * 2} h={h}>
        <Face plane="left" at={[x, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={h - 5} />
          {/* tiny live screen */}
          <rect
            x={5}
            y={5}
            width={18}
            height={11}
            rx={1}
            fill={`url(#${u}-screen)`}
            stroke="rgba(0,0,0,0.7)"
            strokeWidth={0.6}
          />
          <polyline
            points={spark.map((v, i) => `${6.5 + i * 2.5},${4 + v}`).join(' ')}
            stroke={AMBER}
            strokeWidth={0.8}
            strokeLinejoin="round"
            filter={`url(#${u}-bloom)`}
          />
          <Port x={26} y={8} w={4} h={2.5} />
          <Port x={26} y={12} w={4} h={2.5} />
        </Face>
        <Face plane="right" at={[x + N * 2, cy + N, h]}>
          <Seam x={2.5} y={2.5} w={N * 2 - 5} h={h - 5} />
          <Led u={u} x={6} y={h / 2} color={PROFIT} dur={1.6} />
        </Face>
      </Prism>
      <Prism u={u} x={x + 4} y={y + 4} z={h} w={N * 2 - 8} d={N * 2 - 8} h={2} tone="lit" />
      {/* antenna */}
      <Cylinder u={u} x={cx - 7} y={cy - 7} z={h + 2} r={2.4} h={2} />
      <path
        d={pathOf([
          [cx - 7, cy - 7, h + 4],
          [cx - 7, cy - 7, h + 20],
        ])}
        stroke="#3a3a44"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <path
        d={pathOf([
          [cx - 7, cy - 7, h + 4],
          [cx - 7, cy - 7, h + 20],
        ])}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth={0.4}
        transform="translate(-0.4 0)"
      />
      {(() => {
        const [ax, ay] = iso(cx - 7, cy - 7, h + 21);
        return (
          <g>
            <circle cx={ax} cy={ay} r={5} fill={AMBER} opacity={0.14} filter={`url(#${u}-tight)`} />
            <circle
              cx={ax}
              cy={ay}
              r={1.6}
              fill={AMBER}
              filter={`url(#${u}-bloom)`}
              className="iso-pulse"
              style={{ '--lo': 0.45, '--dur': '2.2s' } as CSSVars}
            />
          </g>
        );
      })()}
    </g>
  );
}
