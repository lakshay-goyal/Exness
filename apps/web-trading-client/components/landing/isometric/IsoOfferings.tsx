import { type ReactElement, useId } from 'react';

import { IsoSvg } from './IsoKit';
import { cleanId } from './isometric';
import { FlagDiscs, ShadeDefs } from './IsoShield';
import { VB } from './offerings/scene-theme';

/** Goal-based limits — flag planted on a stepped podium. */
export function IsoGoal({ className }: { className?: string }): ReactElement {
  const u = cleanId(useId());
  return (
    <IsoSvg u={u} viewBox={VB} className={className} extraDefs={<ShadeDefs u={u} />}>
      <g transform="translate(120 159) scale(1.1)">
        <FlagDiscs u={u} pole={92} />
      </g>
    </IsoSvg>
  );
}

export { IsoBalance } from './offerings/IsoBalance';
export { IsoGrowth } from './offerings/IsoGrowth';
export { IsoWallet } from './offerings/IsoWallet';
