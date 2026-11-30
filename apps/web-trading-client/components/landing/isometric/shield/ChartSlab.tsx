import type {
  P2,
  V3,
} from '@repo/shared-contracts/web-trading-client/components/landing/isometric/geometry/mesh';
import { type ReactElement } from 'react';

import { extrude } from '../geometry/extrude';
import { GRAPHITE } from '../geometry/materials';
import { MeshFaces } from '../geometry/MeshFaces';
import { roundRect } from '../geometry/outlines';
import { comb, faceMatrix, vnorm } from '../geometry/vector';
import { type CSSVars, LOSS, PROFIT } from '../IsoKit';
import { pts } from '../isometric';
import { FootShadow } from './scene-floor';

/** Thick chart slab: bezel, inset screen with TP / SL lines, price path and glass glare. */
export function ChartSlab({ u, base }: { u: string; base: V3 }): ReactElement {
  const e1 = vnorm([1, -0.42, 0]);
  const nf = vnorm([0.42, 1, 0]);
  const down: V3 = [0, 0, -1];
  const L = 206;
  const D = 46;
  const plinthH = 12;
  const W = 178;
  const H = 84;
  const T = 9;
  // plinth (rotated rounded slab)
  const plinth = extrude({
    outline: roundRect(L, D, 9, 6),
    at: base,
    e1,
    e2: nf,
    dir: [0, 0, 1],
    len: plinthH,
    mat: GRAPHITE,
  });
  const foot = roundRect(L, D, 9, 3).map((q) => comb(base, e1, q[0], nf, q[1]));
  // panel: front face plane, top-left corner
  const front = comb(base, e1, (L - W) / 2, nf, D / 2 + T / 2, [0, 0, 1], plinthH + H - 2);
  const panel = extrude({
    outline: roundRect(W, H, 7, 5),
    at: front,
    e1,
    e2: down,
    dir: [-nf[0], -nf[1], -nf[2]],
    len: T,
    mat: GRAPHITE,
  });
  const m = faceMatrix(front, e1, down);
  // slot where the panel enters the plinth
  const slot = [
    comb(base, e1, (L - W) / 2 - 3, nf, D / 2 - T / 2 - 2.5, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 + 3, nf, D / 2 - T / 2 - 2.5, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 + 3, nf, D / 2 + T / 2 + 2.5, [0, 0, 1], plinthH),
    comb(base, e1, (L - W) / 2 - 3, nf, D / 2 + T / 2 + 2.5, [0, 0, 1], plinthH),
  ];
  // screen light spilling onto the plinth top in front of the panel
  const spill = [
    comb(base, e1, (L - W) / 2 + 8, nf, D / 2 + T / 2 + 2, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 - 8, nf, D / 2 + T / 2 + 2, [0, 0, 1], plinthH),
    comb(base, e1, (L + W) / 2 - 18, nf, D - 6, [0, 0, 1], plinthH),
    comb(base, e1, (L - W) / 2 + 18, nf, D - 6, [0, 0, 1], plinthH),
  ];
  const price: P2[] = [
    [14, 54],
    [26, 48],
    [36, 56],
    [50, 44],
    [62, 50],
    [76, 40],
    [88, 45],
    [102, 35],
    [116, 38],
    [138, 27],
  ];
  const priceD = price.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
  let priceLen = 0;
  for (let i = 1; i < price.length; i++) {
    const a = price[i - 1] ?? [0, 0];
    const b = price[i] ?? [0, 0];
    priceLen += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  priceLen = Math.ceil(priceLen) + 2;
  const hit = price[price.length - 1] ?? [138, 27];
  const mono = 'var(--font-mono, ui-monospace), ui-monospace, monospace';
  return (
    <g>
      <FootShadow u={u} foot={foot} h={plinthH + H * 0.55} />
      <MeshFaces faces={plinth.sides} overlay={`url(#${u}-mao)`} />
      <polygon points={pts(...plinth.cap)} fill={`url(#${u}-top)`} />
      <path d={plinth.far} stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />
      <path
        d={plinth.near}
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      <polygon
        points={pts(...slot)}
        fill="#08080a"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={0.6}
      />
      <polygon points={pts(...spill)} fill="#a7f3d0" opacity={0.07} filter={`url(#${u}-blur)`} />
      {/* panel body */}
      <MeshFaces faces={panel.sides} />
      <polygon points={pts(...panel.cap)} fill="#111115" />
      <path d={panel.far} stroke="rgba(255,255,255,0.14)" strokeWidth={0.7} />
      <path d={panel.near} stroke="rgba(255,255,255,0.22)" strokeWidth={0.7} />
      <g transform={m}>
        {/* bezel lip */}
        <rect
          x={3}
          y={3}
          width={W - 6}
          height={H - 6}
          rx={5}
          fill="#0b0b0e"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={0.6}
        />
        <rect x={7} y={7} width={W - 14} height={H - 14} rx={3} fill={`url(#${u}-screen)`} />
        <clipPath id={`${u}-scr`}>
          <rect x={7} y={7} width={W - 14} height={H - 14} rx={3} />
        </clipPath>
        <g clipPath={`url(#${u}-scr)`}>
          {[40, 70, 100, 130].map((gx) => (
            <line
              key={gx}
              x1={gx}
              y1={20}
              x2={gx}
              y2={H - 7}
              stroke="rgba(255,255,255,0.045)"
              strokeWidth={0.5}
            />
          ))}
          {[37, 47, 57].map((gy) => (
            <line
              key={gy}
              x1={7}
              y1={gy}
              x2={W - 7}
              y2={gy}
              stroke="rgba(255,255,255,0.035)"
              strokeWidth={0.5}
            />
          ))}
          <text
            x={14}
            y={17.5}
            fontSize={6.2}
            fill="rgba(255,255,255,0.62)"
            fontFamily={mono}
            letterSpacing={0.4}
          >
            BTC-USD · 1m
          </text>
          <text x={W - 14} y={17.5} fontSize={6.2} fill={PROFIT} fontFamily={mono} textAnchor="end">
            +4.2%
          </text>
          {/* TP / SL bands */}
          <rect x={7} y={22} width={W - 14} height={5} fill={PROFIT} opacity={0.08} />
          <rect x={7} y={64} width={W - 14} height={5} fill={LOSS} opacity={0.08} />
          <line
            x1={7}
            y1={27}
            x2={W - 30}
            y2={27}
            stroke={PROFIT}
            strokeOpacity={0.9}
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
          <line
            x1={7}
            y1={64}
            x2={W - 30}
            y2={64}
            stroke={LOSS}
            strokeOpacity={0.9}
            strokeWidth={0.9}
            strokeDasharray="3 3"
          />
          <rect
            x={W - 29}
            y={22.5}
            width={19}
            height={9}
            rx={2}
            fill="rgba(52,211,153,0.16)"
            stroke={PROFIT}
            strokeOpacity={0.7}
            strokeWidth={0.6}
          />
          <text
            x={W - 19.5}
            y={29.2}
            fontSize={5.8}
            fill={PROFIT}
            fontFamily={mono}
            textAnchor="middle"
            fontWeight={600}
          >
            TP
          </text>
          <rect
            x={W - 29}
            y={59.5}
            width={19}
            height={9}
            rx={2}
            fill="rgba(244,63,94,0.16)"
            stroke={LOSS}
            strokeOpacity={0.7}
            strokeWidth={0.6}
          />
          <text
            x={W - 19.5}
            y={66.2}
            fontSize={5.8}
            fill={LOSS}
            fontFamily={mono}
            textAnchor="middle"
            fontWeight={600}
          >
            SL
          </text>
          {/* price */}
          <path d={`${priceD} L${hit[0]} ${H - 7} L14 ${H - 7} Z`} fill={`url(#${u}-area)`} />
          <path
            d={priceD}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
          <path
            d={priceD}
            stroke="#f4f4f5"
            strokeWidth={1.4}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="iso-draw"
            filter={`url(#${u}-bloom)`}
            style={{ '--len': priceLen, '--dur': '7s' } as CSSVars}
          />
          <g transform={`translate(${hit[0]} ${hit[1]})`}>
            <g className="iso-hit" style={{ '--dur': '7s' } as CSSVars}>
              <circle r={8} stroke={PROFIT} strokeWidth={1.1} />
            </g>
            <circle r={2.4} fill={PROFIT} filter={`url(#${u}-bloom)`} />
          </g>
        </g>
        {/* glass glare */}
        <path d={`M7 7 H${W * 0.55} L${W * 0.3} ${H - 7} H7 Z`} fill={`url(#${u}-glare)`} />
        <rect
          x={7.4}
          y={7.4}
          width={W - 14.8}
          height={H - 14.8}
          rx={2.8}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={0.6}
        />
      </g>
    </g>
  );
}
