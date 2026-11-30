import type { V3 } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement, useId } from 'react';

import { Chip, type CSSVars, IsoSvg, LOSS, PROFIT } from './IsoKit';
import { cleanId, iso, type Vec2 } from './isometric';
import { ChartSlab } from './shield/ChartSlab';
import { FlagDiscs } from './shield/FlagDiscs';
import { Puck } from './shield/Puck';
import { GridFloor, ShadeDefs } from './shield/scene-floor';
import { Shield } from './shield/Shield';

/**
 * Take-profit & stop-loss: price on a chart slab hits the TP line, the
 * position auto-closes (shield) and the goal flag goes up.
 */
export function IsoShield({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const slabBase: V3 = [-208, 82, 0];
  const puck: V3 = [50, -22, 0];
  const podium: V3 = [139, -132, 0];
  const shieldScale = 1.18;
  const shieldAt: V3 = [puck[0] - 28 * shieldScale, puck[1] + 4, 96];
  const trace = (list: V3[]): string =>
    list.map((q, i) => `${i ? 'L' : 'M'}${iso(...q).join(' ')}`).join(' ');
  const rail = trace([
    [-4, 28, 0],
    [puck[0] - 32, 26, 0],
    [puck[0] - 32, puck[1], 0],
  ]);
  const rail2 = trace([
    [puck[0] + 31, puck[1], 0],
    [podium[0] - 52, puck[1], 0],
    [podium[0] - 52, podium[1], 0],
  ]);
  const tpChip: Vec2 = [-28, -126];
  const autoChip = iso(puck[0] + 40, puck[1] - 34, 118);
  const slChip: Vec2 = [-302, -30];

  return (
    <IsoSvg
      u={u}
      viewBox="0 0 720 214"
      className={className}
      extraDefs={
        <>
          <ShadeDefs u={u} />
          <linearGradient id={`${u}-screen`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#101015" />
            <stop offset="1" stopColor="#060608" />
          </linearGradient>
          <linearGradient id={`${u}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={PROFIT} stopOpacity="0.2" />
            <stop offset="1" stopColor={PROFIT} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${u}-plate`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#4a4a56" />
            <stop offset="1" stopColor="#1c1c22" />
          </linearGradient>
        </>
      }
    >
      <g transform="translate(360 154)">
        <GridFloor u={u} rx={340} ry={120} step={26} cy={-10} />

        {/* floor traces: chart → auto-close → goal */}
        <g fill="none" strokeLinejoin="round">
          <path d={rail} stroke="rgba(255,255,255,0.1)" strokeWidth={1.6} />
          <path d={rail2} stroke="rgba(255,255,255,0.1)" strokeWidth={1.6} />
          <path
            d={rail}
            stroke={PROFIT}
            strokeWidth={1.2}
            className="iso-comet"
            filter={`url(#${u}-bloom)`}
            style={{ '--seg': 26, '--gap': 220, '--dur': '3.6s' } as CSSVars}
          />
          <path
            d={rail2}
            stroke={PROFIT}
            strokeWidth={1.2}
            className="iso-comet"
            filter={`url(#${u}-bloom)`}
            style={{ '--seg': 26, '--gap': 240, '--dur': '3.6s', '--delay': '1.2s' } as CSSVars}
          />
        </g>

        {/* back → front: chart slab, goal podium, shield on its puck */}
        <ChartSlab u={u} base={slabBase} />
        <g transform={`translate(${iso(...podium).join(' ')})`}>
          <FlagDiscs u={u} pole={84} />
        </g>

        <Puck u={u} x={puck[0]} y={puck[1]} />
        <g className="iso-float" style={{ '--lift': '-6px', '--dur': '6.5s' } as CSSVars}>
          <Shield u={u} at={shieldAt} scale={shieldScale} />
        </g>

        <Chip
          u={u}
          at={[tpChip[0], tpChip[1]]}
          accent={PROFIT}
          className="iso-float"
          style={{ '--lift': '-4px' }}
        >
          TP hit · +4.2%
        </Chip>
        <Chip
          u={u}
          at={[autoChip[0], autoChip[1]]}
          className="iso-float"
          style={{ '--delay': '2.4s', '--lift': '-4px' }}
        >
          auto-close
        </Chip>
        <Chip
          u={u}
          at={[slChip[0], slChip[1]]}
          accent={LOSS}
          className="iso-float"
          style={{ '--delay': '1.5s', '--lift': '-4px' }}
        >
          SL armed
        </Chip>
      </g>
    </IsoSvg>
  );
}

export { extrude } from './geometry/extrude';
export { lathe } from './geometry/lathe';
export { GRAPHITE, METAL } from './geometry/materials';
export { MeshFaces } from './geometry/MeshFaces';
export { circle, roundRect } from './geometry/outlines';
export { Block } from './shield/Block';
export { FlagDiscs } from './shield/FlagDiscs';
export { FootShadow, ShadeDefs } from './shield/scene-floor';
export type {
  Mat,
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
