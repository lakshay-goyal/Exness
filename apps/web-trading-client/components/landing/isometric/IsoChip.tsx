import { type ReactElement, useId } from 'react';

import { ChipLabels } from './chip/ChipLabels';
import { Defs } from './chip/Defs';
import { Scene } from './chip/Scene';
import { IsoSvg } from './IsoKit';
import { cleanId } from './isometric';

/** Secure auth — a padlock hovering over a security chip with live traces. */
export function IsoChip({ className }: { className?: string }): ReactElement {
  const a = cleanId(useId());
  const b = cleanId(useId());
  const base = className ?? 'h-full w-full';
  return (
    <>
      <IsoSvg
        u={a}
        viewBox="-150 -238 300 400"
        className={`${base} hidden lg:block`}
        extraDefs={<Defs u={a} />}
      >
        <Scene u={a} />
        <ChipLabels u={a} layout="tall" />
      </IsoSvg>
      <IsoSvg
        u={b}
        viewBox="-218 -128 436 226"
        className={`${base} lg:hidden`}
        extraDefs={<Defs u={b} />}
      >
        <Scene u={b} />
        <ChipLabels u={b} layout="wide" />
      </IsoSvg>
    </>
  );
}
