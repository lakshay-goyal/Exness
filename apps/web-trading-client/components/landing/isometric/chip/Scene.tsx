import { type ReactElement } from 'react';

import { CastShadow, type CSSVars, Floor, Prism, PROFIT, VIOLET } from '../IsoKit';
import { iso, isoEllipse, pathOf, planeMatrix, pts, type Vec3 } from '../isometric';
import { Box } from './Box';
import { Cap } from './Cap';
import {
  BOARD,
  BOARD_H,
  IHS,
  IHS_H,
  IHS_TOP,
  IHS_Z,
  LEAD_LEN,
  PINS,
  PKG,
  PKG_H,
} from './dimensions';
import { LIT, TRACES } from './traces';

export function Scene({ u }: { u: string }): ReactElement {
  const lockZ = 40;
  const body = { x: -19, y: -8, z: lockZ, w: 38, d: 16, h: 30 };
  const bodyTop = body.z + body.h;
  const lead = `url(#${u}-tin)`;
  const holes: Vec3[] = [
    [-BOARD + 7, -BOARD + 7, BOARD_H],
    [BOARD - 7, -BOARD + 7, BOARD_H],
    [-BOARD + 7, BOARD - 7, BOARD_H],
    [BOARD - 7, BOARD - 7, BOARD_H],
  ];
  const led = { x: -PKG - 18, y: PKG + 10 };
  const ledTop = iso(led.x + 2, led.y + 1.5, BOARD_H + 2);
  const lockShadow = iso(6, 4, IHS_TOP);

  return (
    <g transform="scale(1.3)">
      <Floor u={u} size={110} step={0} />

      {/* PCB section */}
      <Prism
        u={u}
        x={-BOARD}
        y={-BOARD}
        w={BOARD * 2}
        d={BOARD * 2}
        h={BOARD_H}
        topFill={`url(#${u}-pcb)`}
      />

      {/* silkscreen + copper on the board top */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polygon
          points={pts(
            [-PKG - 9, -PKG - 9, BOARD_H],
            [PKG + 9, -PKG - 9, BOARD_H],
            [PKG + 9, PKG + 9, BOARD_H],
            [-PKG - 9, PKG + 9, BOARD_H],
          )}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={0.5}
          strokeDasharray="6 3"
        />
        {TRACES.map((t, i) => (
          <path key={i} d={pathOf(t)} stroke="rgba(255,255,255,0.085)" strokeWidth={1.1} />
        ))}
        {TRACES.map((t, i) => {
          const end = t[t.length - 1] ?? [0, 0, 0];
          const via = isoEllipse(end[0], end[1], end[2], 1.8);
          return (
            <ellipse
              key={i}
              cx={via.cx}
              cy={via.cy}
              rx={via.rx}
              ry={via.ry}
              stroke="rgba(212,212,216,0.35)"
              strokeWidth={0.7}
              fill="#0b0b0e"
            />
          );
        })}
        {holes.map((h, i) => {
          const ring = isoEllipse(h[0], h[1], h[2], 4.2);
          const hole = isoEllipse(h[0], h[1], h[2], 2.4);
          return (
            <g key={i}>
              <ellipse
                cx={ring.cx}
                cy={ring.cy}
                rx={ring.rx}
                ry={ring.ry}
                fill="#3f3f47"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={0.5}
              />
              <ellipse cx={hole.cx} cy={hole.cy} rx={hole.rx} ry={hole.ry} fill="#050506" />
            </g>
          );
        })}
        {/* signal pulses: tight, emissive, no wash */}
        {LIT.map((t, i) => (
          <path
            key={i}
            d={pathOf(t)}
            pathLength={100}
            stroke={i % 3 === 0 ? '#ffffff' : VIOLET}
            strokeWidth={1.2}
            className="iso-comet"
            filter={`url(#${u}-bloom)`}
            style={
              {
                '--seg': 18,
                '--gap': 110,
                '--dur': `${2.8 + (i % 4) * 0.6}s`,
                '--delay': `${-i * 0.7}s`,
              } as CSSVars
            }
          />
        ))}
      </g>
      <g
        transform={planeMatrix('top', [-PKG - 8, PKG + 12, BOARD_H])}
        fontFamily="ui-monospace, monospace"
        fill="rgba(255,255,255,0.28)"
        fontSize={4.5}
      >
        <text x={0} y={0} letterSpacing={0.4}>
          U1
        </text>
      </g>

      {/* passives + status LED */}
      <Cap u={u} x={PKG + 12} y={-PKG - 14} along="x" />
      <Cap u={u} x={PKG + 12} y={-PKG - 6} along="x" />
      <Cap u={u} x={-PKG - 16} y={-PKG + 4} along="y" />
      <Cap u={u} x={PKG + 20} y={PKG + 12} along="y" />
      <Cap u={u} x={-12} y={PKG + 20} along="x" />
      <Prism u={u} x={led.x} y={led.y} z={BOARD_H} w={4} d={3} h={1.6} shadow topFill="#0f2a20" />
      <circle
        cx={ledTop[0]}
        cy={ledTop[1]}
        r={1.3}
        fill={PROFIT}
        filter={`url(#${u}-bloom)`}
        className="iso-pulse"
        style={{ '--lo': 0.55, '--dur': '3.2s' } as CSSVars}
      />

      {/* back leads (behind the package) */}
      {PINS.map((p) => (
        <g key={p}>
          <Box
            spec={{ x: p - 1.3, y: -PKG - LEAD_LEN, z: BOARD_H, w: 2.6, d: LEAD_LEN, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.2}
          />
          <Box
            spec={{ x: -PKG - LEAD_LEN, y: p - 1.3, z: BOARD_H, w: LEAD_LEN, d: 2.6, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.2}
          />
        </g>
      ))}

      {/* package substrate */}
      <Prism
        u={u}
        x={-PKG}
        y={-PKG}
        z={BOARD_H}
        w={PKG * 2}
        d={PKG * 2}
        h={PKG_H}
        topFill={`url(#${u}-sub)`}
        shadow
      />
      {/* pin-1 marker */}
      {(() => {
        const m = isoEllipse(-PKG + 4, -PKG + 4, BOARD_H + PKG_H, 1.4);
        return <ellipse cx={m.cx} cy={m.cy} rx={m.rx} ry={m.ry} fill="rgba(255,255,255,0.35)" />;
      })()}

      {/* integrated heat spreader with a machined chamfer */}
      <CastShadow
        u={u}
        x={-IHS}
        y={-IHS}
        z={IHS_Z}
        w={IHS * 2}
        d={IHS * 2}
        h={IHS_H}
        opacity={0.7}
      />
      <Box
        spec={{ x: -IHS, y: -IHS, z: IHS_Z, w: IHS * 2, d: IHS * 2, h: IHS_H }}
        top={`url(#${u}-ihs-bevel)`}
        left={`url(#${u}-ihs-side-l)`}
        right={`url(#${u}-ihs-side-r)`}
        spec2={0.7}
      />
      <polygon
        points={pts(
          [-IHS + 2.5, -IHS + 2.5, IHS_TOP],
          [IHS - 2.5, -IHS + 2.5, IHS_TOP],
          [IHS - 2.5, IHS - 2.5, IHS_TOP],
          [-IHS + 2.5, IHS - 2.5, IHS_TOP],
        )}
        fill={`url(#${u}-ihs)`}
      />
      {/* brushed-metal streaks */}
      <g stroke="#fff" strokeWidth={0.4}>
        {[-14, -6, 3, 11, 18].map((o, i) => (
          <polyline
            key={o}
            points={pts([-IHS + 3, o, IHS_TOP], [IHS - 3, o, IHS_TOP])}
            opacity={0.04 + (i % 2) * 0.03}
          />
        ))}
      </g>
      <polyline
        points={pts(
          [-IHS + 2.5, IHS - 2.5, IHS_TOP],
          [-IHS + 2.5, -IHS + 2.5, IHS_TOP],
          [IHS - 2.5, -IHS + 2.5, IHS_TOP],
        )}
        stroke="rgba(0,0,0,0.25)"
        strokeWidth={0.6}
        fill="none"
      />
      {/* lock shadow falling on the lid */}
      <ellipse
        cx={lockShadow[0]}
        cy={lockShadow[1]}
        rx={30}
        ry={13}
        fill="#000"
        opacity={0.42}
        filter={`url(#${u}-soft)`}
      />
      <g
        transform={planeMatrix('top', [-IHS + 5, -IHS + 5, IHS_TOP])}
        fontFamily="ui-monospace, monospace"
        fill="rgba(24,24,27,0.55)"
      >
        <text x={0} y={7} fontSize={6} fontWeight={700} letterSpacing={0.8}>
          AUTH-01
        </text>
        <text x={0} y={41} fontSize={3.6} letterSpacing={0.4}>
          OAUTH · PIN · TLS
        </text>
      </g>

      {/* front leads */}
      {PINS.map((p) => (
        <g key={p}>
          <Box
            spec={{ x: p - 1.3, y: PKG, z: BOARD_H, w: 2.6, d: LEAD_LEN, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.5}
          />
          <Box
            spec={{ x: PKG, y: p - 1.3, z: BOARD_H, w: LEAD_LEN, d: 2.6, h: 1.3 }}
            top={lead}
            left="#62626c"
            right="#3a3a42"
            spec2={0.5}
          />
        </g>
      ))}

      {/* hovering padlock */}
      <g className="iso-float" style={{ '--lift': '-5px', '--dur': '6s' } as CSSVars}>
        {/* shackle: a polished tube in the plane through the body's centre */}
        <g
          transform={planeMatrix('left', [body.x, 0, bodyTop + 22])}
          fill="none"
          strokeLinecap="round"
        >
          <path d="M7 26 V13 A12 12 0 0 1 31 13 V26" stroke="#141418" strokeWidth={7.4} />
          <path
            d="M7 26 V13 A12 12 0 0 1 31 13 V26"
            stroke={`url(#${u}-shackle)`}
            strokeWidth={5.4}
          />
          <path
            d="M5.9 24 V13 A13.1 13.1 0 0 1 22 2.2"
            stroke="#fff"
            strokeOpacity={0.55}
            strokeWidth={0.8}
          />
        </g>
        <Box
          spec={body}
          top={`url(#${u}-lk-top)`}
          left={`url(#${u}-lk-left)`}
          right={`url(#${u}-lk-right)`}
          spec2={0.75}
        />
        {/* specular streak + keyhole on the front-left face */}
        <g transform={planeMatrix('left', [body.x, body.y + body.d, bodyTop])}>
          <rect x={4} y={1} width={3} height={28} fill="#fff" opacity={0.08} />
          <rect x={2} y={0.6} width={body.w - 4} height={0.8} fill="#fff" opacity={0.12} />
          <circle cx={19} cy={12} r={3.6} fill="#0a0a0c" />
          <path d="M17.4 13.6 H20.6 L21.4 22 H16.6 Z" fill="#0a0a0c" />
          <circle
            cx={19}
            cy={12}
            r={3.6}
            fill="none"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth={0.5}
          />
          <circle cx={19} cy={6} r={1} fill={PROFIT} filter={`url(#${u}-bloom)`} />
        </g>
      </g>
    </g>
  );
}
