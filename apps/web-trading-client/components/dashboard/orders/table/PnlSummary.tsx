'use client';

import { selectFloatingPnl, selectRealizedPnl } from '@repo/trading-client-state';
import { type ReactElement } from 'react';

import { useAppSelector } from '@/lib/store/hooks';

import { cx, formatSignedCurrency } from '../../shared/format';

export function PnlSummary({ tab }: { tab: 'open' | 'closed' }): ReactElement {
  const pnl = useAppSelector(tab === 'open' ? selectFloatingPnl : selectRealizedPnl);
  return (
    <span className={cx('tabular font-mono', pnl >= 0 ? 'text-profit' : 'text-loss')}>
      {formatSignedCurrency(pnl)}
    </span>
  );
}
