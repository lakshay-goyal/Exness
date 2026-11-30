import type { CSSVars } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
import type { ReactElement, ReactNode } from 'react';

import { cylinder, isoEllipse } from '../isometric';
import { SHADOW_DIR } from './IsoDefs';

/** Vertical cylinder / disc with a specular band and bevelled top rim. */
export function Cylinder({
  u,
  x,
  y,
  z = 0,
  r,
  h,
  topFill,
  shadow,
  className,
  style,
  children,
}: {
  u: string;
  x: number;
  y: number;
  z?: number;
  r: number;
  h: number;
  topFill?: string;
  /** Contact + cast shadow. Defaults to true when resting on z = 0. */
  shadow?: boolean;
  className?: string;
  style?: CSSVars;
  children?: ReactNode;
}): ReactElement {
  const c = cylinder(x, y, z, r, h);
  const { cx, cy, rx, ry } = c.top;
  const withShadow = shadow ?? z === 0;
  const sh = isoEllipse(
    x + Math.min(h, 90) * SHADOW_DIR[0] * 0.5,
    y + Math.min(h, 90) * SHADOW_DIR[1] * 0.5,
    z,
    r * 1.08,
  );
  const ao = c.bottom;
  return (
    <g className={className} style={style}>
      {withShadow ? (
        <g pointerEvents="none">
          <ellipse
            cx={sh.cx}
            cy={sh.cy}
            rx={sh.rx * 1.12}
            ry={sh.ry * 1.12}
            fill="#000"
            opacity={0.4}
            filter={`url(#${u}-soft)`}
          />
          <ellipse
            cx={ao.cx}
            cy={ao.cy + 0.5}
            rx={ao.rx + 1.5}
            ry={ao.ry + 1}
            fill="#000"
            opacity={0.7}
            filter={`url(#${u}-tight)`}
          />
        </g>
      ) : null}
      <path d={c.side} fill={`url(#${u}-cyl)`} />
      {h > 3 ? <path d={c.side} fill={`url(#${u}-cyl-ao)`} /> : null}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={topFill ?? `url(#${u}-disc)`} />
      {/* far rim: faint; near rim: specular bevel */}
      <path
        d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={0.6}
      />
      <path
        d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`}
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      {children}
    </g>
  );
}
