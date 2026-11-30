import { type ReactElement } from 'react';

import { type Mat, ShadeDefs } from '../IsoShield';

/** Brushed silver for coins. */
export const COIN: Mat = { c: [168, 168, 182], amb: 0.24, kd: 0.66, ks: 0.7, shin: 28 };

/** Self-lit emerald for the growth arrow. */
export const EMERALD_SOLID: Mat = { c: [52, 211, 153], amb: 0.62, kd: 0.45, ks: 0.35, shin: 20 };

export function CoinDefs({ u }: { u: string }): ReactElement {
  return (
    <>
      <ShadeDefs u={u} />
      <radialGradient id={`${u}-cointop`} cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#c9c9d4" />
        <stop offset="0.55" stopColor="#85858f" />
        <stop offset="1" stopColor="#4d4d57" />
      </radialGradient>
      <linearGradient id={`${u}-coinface`} x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#d4d4de" />
        <stop offset="0.45" stopColor="#8a8a96" />
        <stop offset="1" stopColor="#3f3f49" />
      </linearGradient>
    </>
  );
}
