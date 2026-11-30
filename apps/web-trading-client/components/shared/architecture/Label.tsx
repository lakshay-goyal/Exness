import type { ReactElement } from 'react';

import { MONO } from './theme';

export function Label({
  x,
  y,
  children,
  anchor = 'start',
}: {
  x: number;
  y: number;
  children: string;
  anchor?: 'start' | 'middle' | 'end';
}): ReactElement {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill="#8b8b94"
      fontSize="10.5"
      letterSpacing="0.1em"
      fontFamily={MONO}
    >
      {children.toUpperCase()}
    </text>
  );
}
