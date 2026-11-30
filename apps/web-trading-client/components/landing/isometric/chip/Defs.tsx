import type { Layout } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoChip';
import { type ReactElement } from 'react';

import { type Vec2 } from '../isometric';

export const CHIPS: Record<Layout, { session: Vec2; oauth: Vec2; pin: Vec2 }> = {
  tall: { session: [-62, -216], oauth: [80, -180], pin: [-94, -140] },
  wide: { session: [-136, -100], oauth: [146, -64], pin: [-150, -40] },
};

export function Defs({ u }: { u: string }): ReactElement {
  return (
    <>
      <linearGradient id={`${u}-pcb`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#24252d" />
        <stop offset="0.55" stopColor="#1a1b21" />
        <stop offset="1" stopColor="#121317" />
      </linearGradient>
      <linearGradient id={`${u}-sub`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1f2a24" />
        <stop offset="1" stopColor="#141a17" />
      </linearGradient>
      {/* brushed heat spreader */}
      <linearGradient id={`${u}-ihs`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#a1a1ac" />
        <stop offset="0.35" stopColor="#7c7c88" />
        <stop offset="0.62" stopColor="#8e8e99" />
        <stop offset="1" stopColor="#585862" />
      </linearGradient>
      <linearGradient id={`${u}-ihs-bevel`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c4c4cc" />
        <stop offset="1" stopColor="#4a4a53" />
      </linearGradient>
      <linearGradient id={`${u}-ihs-side-l`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6e6e79" />
        <stop offset="1" stopColor="#3a3a42" />
      </linearGradient>
      <linearGradient id={`${u}-ihs-side-r`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3d3d45" />
        <stop offset="1" stopColor="#202026" />
      </linearGradient>
      <linearGradient id={`${u}-tin`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d4d4d8" />
        <stop offset="1" stopColor="#8a8a94" />
      </linearGradient>
      {/* padlock: machined aluminium */}
      <linearGradient id={`${u}-lk-top`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#a6a6b0" />
        <stop offset="1" stopColor="#6a6a75" />
      </linearGradient>
      <linearGradient id={`${u}-lk-left`} x1="0" y1="0" x2="0.25" y2="1">
        <stop offset="0" stopColor="#6c6c77" />
        <stop offset="0.55" stopColor="#4a4a54" />
        <stop offset="1" stopColor="#2b2b32" />
      </linearGradient>
      <linearGradient id={`${u}-lk-right`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#34343c" />
        <stop offset="1" stopColor="#141418" />
      </linearGradient>
      <linearGradient id={`${u}-shackle`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b8b8c2" />
        <stop offset="0.3" stopColor="#ececf0" />
        <stop offset="0.65" stopColor="#7a7a85" />
        <stop offset="1" stopColor="#3f3f47" />
      </linearGradient>
    </>
  );
}
