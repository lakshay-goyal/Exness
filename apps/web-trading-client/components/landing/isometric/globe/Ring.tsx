import { type ReactElement } from 'react';

import { type Vec3 } from '../isometric';
import { D2R, facing, proj, RR, visibleRuns } from './coordinates';

/* ------------------------- meridian ring ------------------------- */

const RING_AZ = -58 * D2R;

const RING_DIR: Vec3 = [Math.cos(RING_AZ), Math.sin(RING_AZ), 0];

function ringPoint(t: number): Vec3 {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [RING_DIR[0] * c, RING_DIR[1] * c, s];
}

export const RING_ALL = (() => {
  const s = [];
  for (let i = 0; i <= 60; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / 60;
    s.push({ p: proj(ringPoint(t), RR), vis: true });
  }
  return visibleRuns(s, false);
})();

export const RING_FRONT = (() => {
  const s = [];
  for (let i = 0; i <= 60; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / 60;
    const n = ringPoint(t);
    s.push({ p: proj(n, RR), vis: facing(n) > 0 });
  }
  return visibleRuns(s, false);
})();

export function Ring({ u, d }: { u: string; d: string }): ReactElement {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#0b0b0e" strokeWidth={4.2} />
      <path d={d} stroke={`url(#${u}-brass)`} strokeWidth={2.8} />
      <path
        d={d}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={0.6}
        transform="translate(-0.7 -0.7)"
      />
    </g>
  );
}
