import { type ReactElement, useId } from 'react';

import { type CSSVars, IsoSvg, PROFIT } from '../IsoKit';
import { cleanId, isoEllipse, planeMatrix, pts } from '../isometric';
import { Block, roundRect, type V3 } from '../IsoShield';
import { CoinDefs } from './coin-materials';
import { FlatCoin } from './FlatCoin';
import { MONO, VB } from './scene-theme';
import { StandingCoin } from './StandingCoin';

/** Margin wallet — a vault box with a live USD balance; a coin drops into its slot. */
export function IsoWallet({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  const bx = { x: -62, y: -40, w: 124, d: 80, h: 28 };
  const topZ = bx.h;
  const r = 35;
  const t = 8;
  const slot = { x: -36, y: -6, w: 72, d: 10 };
  const coinC: V3 = [0, slot.y + slot.d / 2 + t / 2, topZ + r + 10];
  const slotTop = roundRect(slot.w, slot.d, 4, 4).map(
    (q): V3 => [slot.x + q[0], slot.y + q[1], topZ],
  );
  const backWall = pts(
    [slot.x, slot.y, topZ],
    [slot.x + slot.w, slot.y, topZ],
    [slot.x + slot.w, slot.y, topZ - 7],
    [slot.x, slot.y, topZ - 7],
  );
  const coinShadow = isoEllipse(coinC[0] + 9, coinC[1] - 2, topZ, 20);
  const lip = (z: number): string =>
    pts([bx.x + 6, bx.y + bx.d, z], [bx.x + bx.w, bx.y + bx.d, z], [bx.x + bx.w, bx.y + 6, z]);
  return (
    <IsoSvg u={u} viewBox={VB} className={className} extraDefs={<CoinDefs u={u} />}>
      <g transform="translate(125 150) scale(1.12)">
        <Block u={u} {...bx} r={11} top={`url(#${u}-top)`} />
        {/* lid seam */}
        <polyline points={lip(topZ - 7)} stroke="rgba(0,0,0,0.55)" strokeWidth={1} fill="none" />
        <polyline
          points={lip(topZ - 8)}
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={0.6}
          fill="none"
        />
        {/* balance display on the front-left face */}
        <g transform={planeMatrix('left', [bx.x + 14, bx.y + bx.d, topZ - 11])}>
          <rect
            width={62}
            height={12}
            rx={2.5}
            fill="#060608"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={0.6}
          />
          <circle
            cx={6}
            cy={6}
            r={1.6}
            fill={PROFIT}
            filter={`url(#${u}-bloom)`}
            className="iso-pulse"
            style={{ '--lo': 0.5 } as CSSVars}
          />
          <text x={11} y={8.6} fontSize={7} fontFamily={MONO} fill={PROFIT} letterSpacing={0.2}>
            $10,000.00
          </text>
          <rect width={62} height={5} rx={2.5} fill="#fff" opacity={0.04} />
        </g>
        {/* slot: dark opening, lit far wall */}
        <clipPath id={`${u}-slot`}>
          <polygon points={pts(...slotTop)} />
        </clipPath>
        <polygon points={pts(...slotTop)} fill="#040405" />
        <g clipPath={`url(#${u}-slot)`}>
          <polygon points={backWall} fill="#2c2c34" />
          <polygon points={backWall} fill={`url(#${u}-mao)`} />
        </g>
        <polyline
          points={pts(
            [slot.x + 3, slot.y + slot.d, topZ],
            [slot.x + slot.w - 3, slot.y + slot.d, topZ],
          )}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={0.8}
          strokeLinecap="round"
        />
        <ellipse
          cx={coinShadow.cx}
          cy={coinShadow.cy}
          rx={coinShadow.rx}
          ry={coinShadow.ry * 0.7}
          fill="#000"
          opacity={0.45}
          filter={`url(#${u}-soft)`}
        />

        {/* coin stack */}
        {[0, 1, 2, 3].map((i) => (
          <FlatCoin
            key={i}
            u={u}
            x={40}
            y={22}
            z={topZ + i * 4.5}
            r={13}
            shadow={i === 0}
            glyph={i === 3 ? '$' : undefined}
          />
        ))}

        <g className="iso-float" style={{ '--lift': '-6px', '--dur': '5.5s' } as CSSVars}>
          <StandingCoin u={u} c={coinC} r={r} t={t} />
        </g>
      </g>
    </IsoSvg>
  );
}
