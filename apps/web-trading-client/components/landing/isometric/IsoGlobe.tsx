import { type ReactElement, useId } from 'react';

import { Defs } from './globe/Defs';
import { Scene } from './globe/Scene';
import { IsoSvg } from './IsoKit';
import { cleanId } from './isometric';

/** Live Binance price feed — a desk globe streaming ticks between hubs. */
export function IsoGlobe({ className }: { className?: string }): ReactElement {
  const a = cleanId(useId());
  const b = cleanId(useId());
  const base = className ?? 'h-full w-full';
  return (
    <>
      {/* tall bento cell (lg) */}
      <IsoSvg
        u={a}
        viewBox="-150 -296 300 400"
        className={`${base} hidden lg:block`}
        extraDefs={<Defs u={a} />}
      >
        <Scene u={a} layout="tall" />
      </IsoSvg>
      {/* wide card (mobile / tablet) */}
      <IsoSvg
        u={b}
        viewBox="-210 -220 420 248"
        className={`${base} lg:hidden`}
        extraDefs={<Defs u={b} />}
      >
        <Scene u={b} layout="wide" />
      </IsoSvg>
    </>
  );
}
