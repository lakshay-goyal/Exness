import type { ReactElement } from 'react';

import { MONO, TONE } from './theme';

export function Cylinder({
  x,
  y,
  w,
  h,
  title,
  sub,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
}): ReactElement {
  const ry = 7;
  const t = TONE.store;
  const body = `M${x},${y + ry} A${w / 2},${ry} 0 0 0 ${x + w},${y + ry} V${y + h - ry} A${w / 2},${ry} 0 0 1 ${x},${y + h - ry} Z`;
  return (
    <g>
      <path d={body} fill="#0c0c10" />
      <path d={body} fill={t.fill} stroke={t.stroke} />
      <ellipse
        cx={x + w / 2}
        cy={y + ry}
        rx={w / 2}
        ry={ry}
        fill="rgb(52 211 153 / 0.12)"
        stroke={t.stroke}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + (sub ? 6 : 9)}
        textAnchor="middle"
        fill={t.text}
        fontSize="12.5"
        fontWeight="500"
      >
        {title}
      </text>
      {sub ? (
        <text
          x={x + w / 2}
          y={y + h / 2 + 20}
          textAnchor="middle"
          fill="#6ee7b7"
          fillOpacity="0.6"
          fontSize="9.5"
          fontFamily={MONO}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}
