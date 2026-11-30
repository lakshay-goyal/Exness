import type { ReactElement } from 'react';

import { MONO, TONE } from './theme';

export function Queue({
  x,
  y,
  w,
  h = 32,
  label = 'Queue',
  warm,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  label?: string;
  warm?: boolean;
}): ReactElement {
  const t = warm ? TONE.warm : TONE.queue;
  const cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#0c0c10" />
      <rect
        x={x + 0.5}
        y={y + 0.5}
        width={w - 1}
        height={h - 1}
        rx={h / 2 - 0.5}
        fill={t.fill}
        stroke={t.stroke}
      />
      {/* message slots */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={x + 13 + i * 6}
          y={cy - 5}
          width="3"
          height="10"
          rx="1"
          fill={warm ? 'rgb(251 191 36 / 0.55)' : 'rgb(255 255 255 / 0.4)'}
          opacity={1 - i * 0.28}
        />
      ))}
      <text
        x={x + 36 + (w - 36) / 2 - 4}
        y={cy + 3.5}
        textAnchor="middle"
        fill={t.text}
        fontSize="10"
        letterSpacing="0.12em"
        fontFamily={MONO}
      >
        {label.toUpperCase()}
      </text>
    </g>
  );
}
