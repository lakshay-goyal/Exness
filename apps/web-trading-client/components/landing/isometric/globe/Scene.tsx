import type { Layout } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoGlobe';
import { type ReactElement } from 'react';

import { Chip, type CSSVars, Cylinder, Floor, LOSS, PROFIT } from '../IsoKit';
import { iso } from '../isometric';
import { CZ, facing, GX, GY, proj, R, RR, SR, unit } from './coordinates';
import { CHIPS, DOTS, GRATICULE, HUBS, ROUTES } from './map-data';
import { Ring, RING_ALL, RING_FRONT } from './Ring';

export function Scene({ u, layout }: { u: string; layout: Layout }): ReactElement {
  const c = CHIPS[layout];
  const north = iso(0, 0, CZ + RR);
  const sphereShadow = iso(34, 14, 0);
  const hubs = Object.values(HUBS)
    .map((h) => unit(h[1], h[0]))
    .filter((n) => facing(n) > 0.12)
    .map((n) => proj(n));

  return (
    <>
      <Floor u={u} size={130} step={18} />
      {/* the sphere's own soft shadow, thrown toward the front-right */}
      <ellipse
        cx={sphereShadow[0]}
        cy={sphereShadow[1]}
        rx={SR * 0.92}
        ry={SR * 0.4}
        fill="#000"
        opacity={0.38}
        filter={`url(#${u}-soft)`}
      />

      {/* stand: weighted base, collar and neck */}
      <Cylinder u={u} x={0} y={0} z={0} r={36} h={8} />
      <Cylinder u={u} x={0} y={0} z={8} r={14} h={5} topFill={`url(#${u}-top-lit)`} />
      <Cylinder u={u} x={0} y={0} z={13} r={3.2} h={CZ - RR - 13} />

      {/* meridian ring, full length (the sphere hides its far side) */}
      <Ring u={u} d={RING_ALL} />

      {/* sphere */}
      <circle cx={GX} cy={GY} r={SR} fill={`url(#${u}-ocean)`} />
      <g clipPath={`url(#${u}-ball)`}>
        <g mask={`url(#${u}-limb)`}>
          <path d={GRATICULE} stroke="rgba(255,255,255,0.075)" strokeWidth={0.6} fill="none" />
          <g fill="#e4e4e7">
            {DOTS.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} />
            ))}
          </g>
        </g>
        <circle cx={GX} cy={GY} r={SR} fill={`url(#${u}-term)`} />
        {/* specular hotspot (soft lobe + tight core) */}
        <ellipse
          cx={GX - SR * 0.42}
          cy={GY - SR * 0.5}
          rx={SR * 0.26}
          ry={SR * 0.16}
          transform={`rotate(-38 ${GX - SR * 0.42} ${GY - SR * 0.5})`}
          fill="#fff"
          opacity={0.12}
          filter={`url(#${u}-soft)`}
        />
        <ellipse
          cx={GX - SR * 0.45}
          cy={GY - SR * 0.52}
          rx={SR * 0.07}
          ry={SR * 0.04}
          transform={`rotate(-38 ${GX - SR * 0.45} ${GY - SR * 0.52})`}
          fill="#fff"
          opacity={0.35}
          filter={`url(#${u}-tight)`}
        />
        {/* bounce light hugging the lower-right limb */}
        <circle
          cx={GX + 3}
          cy={GY + 3}
          r={SR}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.05}
          strokeWidth={6}
          filter={`url(#${u}-tight)`}
        />
      </g>
      <circle
        cx={GX}
        cy={GY}
        r={SR - 0.4}
        fill="none"
        stroke={`url(#${u}-rim)`}
        strokeWidth={0.9}
      />

      {/* live routes: faint great-circle arcs with ticks racing along them */}
      <g fill="none" strokeLinecap="round">
        {ROUTES.map((r, i) => (
          <g key={i}>
            <path d={r.d} stroke="rgba(255,255,255,0.22)" strokeWidth={0.7} />
            <path
              d={r.d}
              pathLength={100}
              stroke={i % 2 ? '#ffffff' : PROFIT}
              strokeWidth={1.4}
              className="iso-comet"
              filter={`url(#${u}-bloom)`}
              style={
                {
                  '--seg': 14,
                  '--gap': 120,
                  '--dur': `${3.2 + i * 0.7}s`,
                  '--delay': `${-i * 1.1}s`,
                } as CSSVars
              }
            />
          </g>
        ))}
      </g>
      {hubs.map(([x, y], i) => (
        <g key={i}>
          <g opacity={0.35}>
            <circle
              cx={x}
              cy={y}
              r={3.2}
              fill={PROFIT}
              className="iso-pulse"
              style={{ '--lo': 0.25, '--dur': '3.6s', '--delay': `${i * 0.6}s` } as CSSVars}
            />
          </g>
          <circle cx={x} cy={y} r={1.15} fill="#ecfdf5" />
        </g>
      ))}

      {/* near half of the ring + polar pin on top of the sphere */}
      <Ring u={u} d={RING_FRONT} />
      <Cylinder u={u} x={0} y={0} z={CZ + R - 2} r={1.6} h={RR - R + 2} />
      <Cylinder u={u} x={0} y={0} z={CZ + RR - 1} r={3.4} h={2.6} topFill={`url(#${u}-top-lit)`} />
      <circle cx={north[0] - 1} cy={north[1] - 2.2} r={0.9} fill="#fff" opacity={0.7} />

      {/* floating ticks */}
      <Chip
        u={u}
        at={c.btc}
        accent={PROFIT}
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s' }}
      >
        BTC 97,412.5
      </Chip>
      <Chip
        u={u}
        at={c.eth}
        accent={LOSS}
        className="iso-float"
        style={{ '--delay': '1.3s', '--lift': '-4px', '--dur': '7s' }}
      >
        ETH 3,612.08
      </Chip>
      <Chip
        u={u}
        at={c.sol}
        accent={PROFIT}
        className="iso-float"
        style={{ '--delay': '2.5s', '--lift': '-4px', '--dur': '7s' }}
      >
        SOL 241.30
      </Chip>
    </>
  );
}
