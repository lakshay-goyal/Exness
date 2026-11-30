import type { CSSVars } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
import type { ReactElement, ReactNode } from 'react';

import { type Vec2 } from '../isometric';

/** Floating glass label chip in screen space (not projected). */
export function Chip({
  at,
  children,
  width: widthProp,
  accent,
  u,
  className,
  style,
}: {
  at: Vec2;
  children: ReactNode;
  /** Defaults to a width fitted to string children. */
  width?: number;
  accent?: string;
  /** Illustration id — enables the soft drop shadow + glass gradient. */
  u?: string;
  className?: string;
  style?: CSSVars;
}): ReactElement {
  const h = 22;
  const chars = typeof children === 'string' ? children.length : 8;
  const width = widthProp ?? Math.round(chars * 6.3 + (accent ? 36 : 26));
  const [x, y] = at;
  const left = x - width / 2;
  const topY = y - h / 2;
  return (
    <g className={className} style={style}>
      {u ? (
        <rect
          x={left + 3}
          y={topY + 5}
          width={width - 6}
          height={h}
          rx={h / 2}
          fill="#000"
          opacity={0.55}
          filter={`url(#${u}-soft)`}
        />
      ) : null}
      <rect
        x={left}
        y={topY}
        width={width}
        height={h}
        rx={h / 2}
        fill={u ? `url(#${u}-chip)` : 'rgba(22,22,27,0.94)'}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={0.75}
      />
      {/* top lip catching the light */}
      <path
        d={`M${left + h / 2} ${topY + 0.9} H${left + width - h / 2}`}
        stroke="rgba(255,255,255,0.2)"
        strokeWidth={0.75}
        strokeLinecap="round"
      />
      {accent ? (
        <>
          <circle cx={left + 11} cy={y} r={4.5} fill={accent} opacity={0.16} />
          <circle cx={left + 11} cy={y} r={2.3} fill={accent} />
        </>
      ) : null}
      <text
        x={accent ? x + 5 : x}
        y={y + 3.6}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={500}
        fontFamily="var(--font-mono, ui-monospace), ui-monospace, monospace"
        fill="rgba(244,244,245,0.9)"
        letterSpacing={0.1}
      >
        {children}
      </text>
    </g>
  );
}
