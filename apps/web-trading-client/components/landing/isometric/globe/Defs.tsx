import { type ReactElement } from 'react';

import { GX, GY, SR } from './coordinates';

export function Defs({ u }: { u: string }): ReactElement {
  return (
    <>
      <radialGradient id={`${u}-ocean`} cx="0.34" cy="0.28" r="0.78">
        <stop offset="0" stopColor="#3b3e4a" />
        <stop offset="0.42" stopColor="#1c1e26" />
        <stop offset="0.8" stopColor="#0d0e12" />
        <stop offset="1" stopColor="#09090b" />
      </radialGradient>
      {/* terminator: darkens the side turned away from the key light */}
      <radialGradient id={`${u}-term`} cx="0.3" cy="0.24" r="0.95">
        <stop offset="0.38" stopColor="#000" stopOpacity="0" />
        <stop offset="0.7" stopColor="#000" stopOpacity="0.55" />
        <stop offset="1" stopColor="#000" stopOpacity="0.85" />
      </radialGradient>
      {/* bounce light on the shadow-side limb */}
      <linearGradient id={`${u}-rim`} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
        <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.78" stopColor="#fff" stopOpacity="0.04" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.26" />
      </linearGradient>
      <radialGradient id={`${u}-limbfade`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.55" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.2" />
      </radialGradient>
      <mask
        id={`${u}-limb`}
        maskUnits="userSpaceOnUse"
        x={GX - SR - 2}
        y={GY - SR - 2}
        width={SR * 2 + 4}
        height={SR * 2 + 4}
      >
        <circle cx={GX} cy={GY} r={SR} fill={`url(#${u}-limbfade)`} />
      </mask>
      <clipPath id={`${u}-ball`}>
        <circle cx={GX} cy={GY} r={SR} />
      </clipPath>
      {/* polished meridian ring: lit on the left, falling off to the right */}
      <linearGradient
        id={`${u}-brass`}
        gradientUnits="userSpaceOnUse"
        x1={GX - SR}
        y1={GY - SR}
        x2={GX + SR}
        y2={GY + SR}
      >
        <stop offset="0" stopColor="#d4d4d8" />
        <stop offset="0.35" stopColor="#8b8b96" />
        <stop offset="0.7" stopColor="#4a4a53" />
        <stop offset="1" stopColor="#2a2a30" />
      </linearGradient>
    </>
  );
}
