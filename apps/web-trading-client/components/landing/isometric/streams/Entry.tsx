import { type ReactElement } from 'react';

import { Prism } from '../IsoKit';
import { Face, Seam } from './hardware';
import { ED, EH, EW, TH } from './layout';

/** One stream entry: a small cartridge with an id stripe. */
export function Entry({ u, cx, seq }: { u: string; cx: number; seq: number }): ReactElement {
  const x = cx - EW;
  const z = TH - 2;
  return (
    <Prism u={u} x={x} y={-ED} z={z} w={EW * 2} d={ED * 2} h={EH} tone="lit" shadow>
      <Face plane="left" at={[x, ED, z + EH]}>
        <Seam x={2} y={2} w={EW * 2 - 4} h={EH - 4} />
      </Face>
      <Face plane="right" at={[x + EW * 2, ED, z + EH]}>
        <path
          d={`M3 ${EH / 2} H${7 + ((seq * 5) % 11)}`}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1}
          strokeLinecap="round"
        />
        <path
          d={`M3 ${EH / 2 + 2.6} H${6 + ((seq * 3) % 7)}`}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={0.8}
          strokeLinecap="round"
        />
      </Face>
      <Face plane="top" at={[x, -ED, z + EH]}>
        <rect
          x={3}
          y={3}
          width={EW * 2 - 6}
          height={ED * 2 - 6}
          rx={1.2}
          stroke="rgba(0,0,0,0.35)"
          strokeWidth={0.6}
          fill="none"
        />
      </Face>
    </Prism>
  );
}
