import { type ReactElement } from 'react';

import { CastShadow } from '../IsoKit';
import { type PrismSpec } from '../isometric';
import { Box } from './Box';
import { BOARD_H } from './dimensions';

/** 0402-style SMD capacitor: tinned end caps + ceramic body. */
export function Cap({
  u,
  x,
  y,
  along,
}: {
  u: string;
  x: number;
  y: number;
  along: 'x' | 'y';
}): ReactElement {
  const z = BOARD_H;
  const L = 7;
  const W = 3.4;
  const H = 2.4;
  const cap = 1.6;
  const parts: PrismSpec[] =
    along === 'x'
      ? [
          { x, y, z, w: cap, d: W, h: H },
          { x: x + cap, y, z, w: L - cap * 2, d: W, h: H - 0.2 },
          { x: x + L - cap, y, z, w: cap, d: W, h: H },
        ]
      : [
          { x, y, z, w: W, d: cap, h: H },
          { x, y: y + cap, z, w: W, d: L - cap * 2, h: H - 0.2 },
          { x, y: y + L - cap, z, w: W, d: cap, h: H },
        ];
  return (
    <g>
      <CastShadow
        u={u}
        x={x}
        y={y}
        z={z}
        w={along === 'x' ? L : W}
        d={along === 'x' ? W : L}
        h={H}
        opacity={0.8}
      />
      {parts.map((p, i) =>
        i === 1 ? (
          <Box key={i} spec={p} top="#5b4a3a" left="#3b2f25" right="#251d17" spec2={0.25} />
        ) : (
          <Box key={i} spec={p} top={`url(#${u}-tin)`} left="#6b6b75" right="#3a3a42" spec2={0.6} />
        ),
      )}
    </g>
  );
}
