import type { Layout } from '@repo/shared-contracts/web-trading-client/components/landing/isometric/IsoChip';
import { type ReactElement } from 'react';

import { Chip, PROFIT, VIOLET } from '../IsoKit';
import { CHIPS } from './Defs';

export function ChipLabels({ u, layout }: { u: string; layout: Layout }): ReactElement {
  const c = CHIPS[layout];
  return (
    <>
      <Chip
        u={u}
        at={c.session}
        accent={PROFIT}
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s', '--delay': '0.6s' }}
      >
        session · httpOnly
      </Chip>
      <Chip
        u={u}
        at={c.oauth}
        accent="#e4e4e7"
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s', '--delay': '1.8s' }}
      >
        Google OAuth
      </Chip>
      <Chip
        u={u}
        at={c.pin}
        accent={VIOLET}
        className="iso-float"
        style={{ '--lift': '-4px', '--dur': '7s', '--delay': '3s' }}
      >
        PIN ••••
      </Chip>
    </>
  );
}
