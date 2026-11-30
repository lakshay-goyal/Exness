'use client';

import type { SelectHandler } from '@repo/shared-contracts/web-trading-client/components/dashboard/orders/OrdersTable';
import { type KeyboardEvent } from 'react';

import type { TradeSelection } from '../../shared/types';

export const th =
  'px-4 py-3 text-left text-[11px] font-medium tracking-wide text-zinc-500 uppercase whitespace-nowrap';

export const td = 'px-4 py-3 whitespace-nowrap';

export const num = 'tabular font-mono text-[13px] text-zinc-300';

export const rowClass =
  'group cursor-pointer transition-colors hover:bg-white/[0.025] focus-visible:bg-white/[0.04] focus-visible:outline-none';

export const keySelect = (
  event: KeyboardEvent,
  onSelect: SelectHandler,
  selection: TradeSelection,
) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onSelect(selection);
  }
};
