import type { CSSVars } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoKit';
import type { ReactElement, ReactNode } from 'react';

import { IsoDefs } from './kit/IsoDefs';

/** Root <svg> for an illustration: responsive, decorative, defs included. */
export function IsoSvg({
  u,
  viewBox,
  children,
  className,
  extraDefs,
}: {
  u: string;
  viewBox: string;
  children: ReactNode;
  className?: string;
  extraDefs?: ReactNode;
}): ReactElement {
  return (
    <svg
      viewBox={viewBox}
      className={className ?? 'h-full w-full'}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <IsoDefs u={u} />
      {extraDefs ? <defs>{extraDefs}</defs> : null}
      {children}
    </svg>
  );
}

export type { CSSVars };

export { CastShadow } from './kit/CastShadow';
export { Chip } from './kit/Chip';
export { LOSS, PROFIT, VIOLET } from './kit/colors';
export { Cylinder } from './kit/Cylinder';
export { Floor } from './kit/Floor';
export { IsoStyles } from './kit/IsoStyles';
export { Packet } from './kit/Packet';
export { Prism } from './kit/Prism';
