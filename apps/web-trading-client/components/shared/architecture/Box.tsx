import type { ReactElement } from 'react';

import { MONO, TONE } from './theme';

/* ---------------------------- primitives ---------------------------- */

export function Box({
  x,
  y,
  w,
  h,
  title,
  sub,
  sub2,
  hot,
  dot,
  size = 14,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  sub2?: string;
  hot?: boolean;
  dot?: boolean;
  size?: number;
}): ReactElement {
  const t = hot ? TONE.hot : TONE.service;
  const cx = x + w / 2;
  const lines = sub2 ? 2 : sub ? 1 : 0;
  const titleY = y + h / 2 + 5 - lines * 8;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="#0c0c10" />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={w - 1}
        height={h - 1}
        rx="13.5"
        fill={t.fill}
        stroke={t.stroke}
      />
      {/* top bevel highlight */}
      <path
        d={`M${x + 14},${y + 1} H${x + w - 14}`}
        stroke="rgb(255 255 255 / 0.14)"
        strokeLinecap="round"
      />
      <text x={cx} y={titleY} textAnchor="middle" fill={t.text} fontSize={size} fontWeight="500">
        {title}
      </text>
      {sub ? (
        <text
          x={cx}
          y={titleY + 17}
          textAnchor="middle"
          fill="#8b8b94"
          fontSize="10"
          fontFamily={MONO}
        >
          {sub}
          {sub2 ? (
            <tspan x={cx} dy="13">
              {sub2}
            </tspan>
          ) : null}
        </text>
      ) : null}
      {dot ? (
        <circle cx={x + w - 12} cy={y + 12} r="3" fill="#34d399" className="animate-pulse-soft" />
      ) : null}
    </g>
  );
}
