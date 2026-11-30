'use client';

import type { SelectHandler } from '@repo/shared-contracts/web-trading-client/components/dashboard/orders/OrdersTable';
import { X } from 'lucide-react';
import { memo, type ReactElement } from 'react';

import { cx, formatMarketPrice, formatNumber, formatSignedCurrency } from '../../shared/format';
import type { OpenOrder, TradeSelection } from '../../shared/types';
import { SidePill, SymbolCell } from './cells';
import { keySelect, num, rowClass, td } from './table-styles';

export const OpenRow = memo(
  ({
    order,
    closing,
    onCloseOrder,
    onSelect,
  }: {
    order: OpenOrder;
    closing: boolean;
    onCloseOrder: (orderId: string) => void;
    onSelect: SelectHandler;
  }): ReactElement => {
    const selection: TradeSelection = { id: order.id, status: 'open' };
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
        <td className={cx(td, num, 'text-right text-zinc-100')}>
          {formatMarketPrice(order.currentPrice)}
        </td>
        <td className={cx(td, num, 'text-right')}>{formatMarketPrice(order.takeProfit)}</td>
        <td className={cx(td, num, 'text-right')}>{formatMarketPrice(order.stopLoss)}</td>
        <td
          className={cx(
            td,
            'tabular text-right font-mono text-[13px] font-medium',
            order.pnl >= 0 ? 'text-profit' : 'text-loss',
          )}
        >
          {formatSignedCurrency(order.pnl)}
        </td>
        <td className={cx(td, 'text-right')}>
          <button
            type="button"
            className="neu-sm neu-pressable inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium text-zinc-300 transition-colors hover:text-rose-300 disabled:opacity-40"
            onClick={(event) => {
              event.stopPropagation();
              onCloseOrder(order.id);
            }}
            disabled={closing}
            aria-label={`Close ${order.symbol} order`}
          >
            {closing ? (
              <span className="size-3 animate-spin rounded-full border border-zinc-400 border-t-transparent" />
            ) : (
              <X className="size-3" />
            )}
            Close
          </button>
        </td>
      </tr>
    );
  },
);

OpenRow.displayName = 'OpenRow';
