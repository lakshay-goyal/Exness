'use client';

import type { SelectHandler } from '@repo/shared-contracts/web-trading-client/components/dashboard/orders/OrdersTable';
import { memo, type ReactElement } from 'react';

import {
  cx,
  formatCloseReason,
  formatMarketPrice,
  formatNumber,
  formatShortDateTime,
  formatSignedCurrency,
} from '../../shared/format';
import type { CloseOrder, TradeSelection } from '../../shared/types';
import { SidePill, SymbolCell } from './cells';
import { keySelect, num, rowClass, td } from './table-styles';

export const ClosedRow = memo(
  ({ order, onSelect }: { order: CloseOrder; onSelect: SelectHandler }): ReactElement => {
    const selection: TradeSelection = { id: order.id, status: 'closed' };
    return (
      <tr
        tabIndex={0}
        className={rowClass}
        onClick={() => onSelect(selection)}
        onKeyDown={(event) => keySelect(event, onSelect, selection)}
      >
        <td className={td}>
          <SymbolCell symbol={order.symbol} leverage={order.leverage} />
        </td>
        <td className={td}>
          <SidePill type={order.type} />
        </td>
        <td className={cx(td, num, 'text-right')}>{formatNumber(order.volume)}</td>
        <td className={cx(td, num, 'text-right')}>{formatMarketPrice(order.openPrice)}</td>
        <td className={cx(td, num, 'text-right')}>{formatMarketPrice(order.closePrice)}</td>
        <td className={cx(td, num, 'text-right')}>{formatMarketPrice(order.takeProfit)}</td>
        <td className={cx(td, num, 'text-right')}>{formatMarketPrice(order.stopLoss)}</td>
        <td className={cx(td, 'tabular font-mono text-xs text-zinc-500')}>
          {formatShortDateTime(order.openTime)}
        </td>
        <td className={cx(td, 'tabular font-mono text-xs text-zinc-500')}>
          {formatShortDateTime(order.closeTime)}
        </td>
        <td
          className={cx(
            td,
            'tabular text-right font-mono text-[13px] font-medium',
            order.pnl >= 0 ? 'text-profit' : 'text-loss',
          )}
        >
          {formatSignedCurrency(order.pnl)}
        </td>
        <td className={td}>
          <span className="border-hairline-strong rounded-md border bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-300">
            {formatCloseReason(order.closeReason)}
          </span>
        </td>
      </tr>
    );
  },
);

ClosedRow.displayName = 'ClosedRow';
