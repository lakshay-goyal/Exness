import type { ReactElement } from 'react';

import { MONO, TONE } from './theme';

export function Circle({
  cx,
  cy,
  r,
  title,
  sub,
  kind,
}: {
  cx: number;
  cy: number;
  r: number;
  title: string;
  sub?: string;
  kind: 'worker' | 'external';
}): ReactElement {
  const t = TONE[kind];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#0c0c10" />
      <circle
        cx={cx}
        cy={cy}
        r={r - 0.5}
        fill={t.fill}
        stroke={t.stroke}
        strokeDasharray={kind === 'external' ? '3 4' : undefined}
      />
      <text
        x={cx}
        y={cy + (sub ? -1 : 4)}
        textAnchor="middle"
        fill={t.text}
        fontSize="12"
        fontWeight="500"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fill="#8b8b94"
          fontSize="9.5"
          fontFamily={MONO}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}
