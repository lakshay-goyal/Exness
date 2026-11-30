import type { ReactElement } from 'react';

export function Edge({
  d,
  dur,
  delay = '0s',
  dim,
}: {
  d: string;
  dur: string;
  delay?: string;
  dim?: boolean;
}): ReactElement {
  return (
    <g>
      <path d={d} stroke="rgb(255 255 255 / 0.07)" strokeWidth="1" />
      <path
        d={d}
        stroke={dim ? 'rgb(255 255 255 / 0.28)' : 'rgb(255 255 255 / 0.48)'}
        strokeWidth="1.15"
        className="animate-dash"
        markerEnd="url(#arch-arrow)"
      />
      <circle r="2.4" fill="#fff">
        <animateMotion dur={dur} begin={delay} repeatCount="indefinite" path={d} />
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.12;0.85;1"
          dur={dur}
          begin={delay}
          repeatCount="indefinite"
        />
      </circle>
    </g>
  );
}
