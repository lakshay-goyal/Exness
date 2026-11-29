'use client';

import { memo, useCallback, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { AlertTriangle, History, Inbox, Layers, X } from 'lucide-react';
import {
  cx,
  formatCloseReason,
  formatMarketPrice,
  formatNumber,
  formatShortDateTime,
  formatSignedCurrency,
  getMarketCode,
} from './format';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import {
  selectClosedCount,
  selectClosedError,
  selectClosedLoading,
  selectClosedOrders,
  selectClosingIds,
  selectFloatingPnl,
  selectLiveOpenOrders,
  selectOpenCount,
  selectOpenError,
  selectOpenLoading,
  selectRealizedPnl,
} from '@repo/state';
import { ordersTabChanged, tradeSelected } from '@/lib/store/slices/uiSlice';
import type { CloseOrder, OpenOrder, TradeSelection } from './types';
import { CoinGlyph, EmptyState, Panel, PanelHeader, Segmented } from './ui';

export function SidePill({ type }: { type: string }): ReactElement {
  const buy = type === 'Buy';
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset',
        buy
          ? 'text-profit bg-emerald-400/10 ring-emerald-400/20'
          : 'text-loss bg-rose-500/10 ring-rose-500/20',
      )}
    >
      <span className={cx('size-1.5 rounded-full', buy ? 'bg-profit' : 'bg-loss')} />
      {type}
    </span>
  );
}

function SymbolCell({ symbol, leverage }: { symbol: string; leverage: number }): ReactElement {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <CoinGlyph symbol={symbol} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-zinc-100">{getMarketCode(symbol)}/USDC</p>
        <p className="tabular font-mono text-[10px] text-zinc-500">{leverage}x</p>
      </div>
    </div>
  );
}

const th =
  'px-4 py-3 text-left text-[11px] font-medium tracking-wide text-zinc-500 uppercase whitespace-nowrap';
const td = 'px-4 py-3 whitespace-nowrap';
const num = 'tabular font-mono text-[13px] text-zinc-300';

function TableShell({ head, children }: { head: ReactNode; children: ReactNode }): ReactElement {
  return (
    <div className="border-hairline max-h-[460px] overflow-auto rounded-xl border">
      <table className="w-full min-w-[960px] border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-[rgb(14_14_18/0.92)] backdrop-blur-md">
          <tr className="shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)]">{head}</tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">{children}</tbody>
      </table>
    </div>
  );
}

const rowClass =
  'group cursor-pointer transition-colors hover:bg-white/[0.025] focus-visible:bg-white/[0.04] focus-visible:outline-none';

type SelectHandler = (selection: TradeSelection) => void;

const keySelect = (event: KeyboardEvent, onSelect: SelectHandler, selection: TradeSelection) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onSelect(selection);
  }
};

const OpenRow = memo(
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

const ClosedRow = memo(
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

/**
 * Positions & history panel. Reads straight from the store: the open table
 * re-renders only when a position's mark moves (and only that row repaints),
 * and the closed table only when the history actually changes.
 */
export function OrdersTable({
  onCloseOrder,
}: {
  onCloseOrder: (orderId: string) => void;
}): ReactElement {
  const dispatch = useAppDispatch();
  const activeTab = useAppSelector((state) => state.ui.ordersTab);
  const openCount = useAppSelector(selectOpenCount);
  const closedCount = useAppSelector(selectClosedCount);
  const openLoading = useAppSelector(selectOpenLoading);
  const closedLoading = useAppSelector(selectClosedLoading);
  const onTabChange = useCallback(
    (tab: string) => dispatch(ordersTabChanged(tab === 'closed' ? 'closed' : 'open')),
    [dispatch],
  );
  const onSelect = useCallback(
    (selection: TradeSelection) => dispatch(tradeSelected(selection)),
    [dispatch],
  );

  return (
    <Panel id="positions" className="scroll-mt-24 p-5 sm:p-6">
      <PanelHeader
        icon={activeTab === 'open' ? <Layers /> : <History />}
        eyebrow="Activity"
        title="Positions & history"
        action={
          <Segmented
            ariaLabel="Order status"
            value={activeTab}
            onChange={onTabChange}
            options={[
              {
                value: 'open',
                label: (
                  <>
                    Open
                    <span className="tabular rounded-md bg-white/[0.06] px-1.5 font-mono text-[10px]">
                      {openLoading ? '…' : openCount}
                    </span>
                  </>
                ),
              },
              {
                value: 'closed',
                label: (
                  <>
                    Closed
                    <span className="tabular rounded-md bg-white/[0.06] px-1.5 font-mono text-[10px]">
                      {closedLoading ? '…' : closedCount}
                    </span>
                  </>
                ),
              },
            ]}
          />
        }
      />

      <div className="text-muted-foreground mt-4 mb-3 flex items-center gap-2 text-xs">
        {activeTab === 'open' ? 'Floating P&L' : 'Realized P&L'}
        <PnlSummary tab={activeTab} />
        <span className="text-zinc-700">·</span>
        Click a row for details
      </div>

      {activeTab === 'open' ? (
        <OpenPositions onCloseOrder={onCloseOrder} onSelect={onSelect} />
      ) : (
        <ClosedHistory onSelect={onSelect} />
      )}
    </Panel>
  );
}

function PnlSummary({ tab }: { tab: 'open' | 'closed' }): ReactElement {
  const pnl = useAppSelector(tab === 'open' ? selectFloatingPnl : selectRealizedPnl);
  return (
    <span className={cx('tabular font-mono', pnl >= 0 ? 'text-profit' : 'text-loss')}>
      {formatSignedCurrency(pnl)}
    </span>
  );
}

function OpenPositions({
  onCloseOrder,
  onSelect,
}: {
  onCloseOrder: (orderId: string) => void;
  onSelect: SelectHandler;
}): ReactElement {
  const orders = useAppSelector(selectLiveOpenOrders);
  const loading = useAppSelector(selectOpenLoading);
  const error = useAppSelector(selectOpenError);
  const closingIds = useAppSelector(selectClosingIds);

  if (loading && orders.length === 0) return <LoadingRows />;
  if (error !== null && orders.length === 0) return <ListError message={error} />;
  if (orders.length === 0) {
    return (
      <div className="border-hairline rounded-xl border border-dashed">
        <EmptyState
          icon={<Inbox />}
          title="No open positions"
          description="Place a market order from the trade ticket to open one."
        />
      </div>
    );
  }

  return (
    <TableShell
      head={
        <>
          <th className={th}>Market</th>
          <th className={th}>Side</th>
          <th className={cx(th, 'text-right')}>Volume</th>
          <th className={cx(th, 'text-right')}>Open price</th>
          <th className={cx(th, 'text-right')}>Current</th>
          <th className={cx(th, 'text-right')}>Take profit</th>
          <th className={cx(th, 'text-right')}>Stop loss</th>
          <th className={cx(th, 'text-right')}>P&amp;L</th>
          <th className={cx(th, 'text-right')}>Action</th>
        </>
      }
    >
      {orders.map((order) => (
        <OpenRow
          key={order.id}
          order={order}
          closing={closingIds.includes(order.id)}
          onCloseOrder={onCloseOrder}
          onSelect={onSelect}
        />
      ))}
    </TableShell>
  );
}

function ClosedHistory({ onSelect }: { onSelect: SelectHandler }): ReactElement {
  const orders = useAppSelector(selectClosedOrders);
  const loading = useAppSelector(selectClosedLoading);
  const error = useAppSelector(selectClosedError);

  if (loading && orders.length === 0) return <LoadingRows />;
  if (error !== null && orders.length === 0) return <ListError message={error} />;
  if (orders.length === 0) {
    return (
      <div className="border-hairline rounded-xl border border-dashed">
        <EmptyState
          icon={<History />}
          title="No closed trades yet"
          description="Closed positions and their realized P&L will appear here."
        />
      </div>
    );
  }

  return (
    <TableShell
      head={
        <>
          <th className={th}>Market</th>
          <th className={th}>Side</th>
          <th className={cx(th, 'text-right')}>Volume</th>
          <th className={cx(th, 'text-right')}>Open price</th>
          <th className={cx(th, 'text-right')}>Close price</th>
          <th className={cx(th, 'text-right')}>Take profit</th>
          <th className={cx(th, 'text-right')}>Stop loss</th>
          <th className={th}>Opened</th>
          <th className={th}>Closed</th>
          <th className={cx(th, 'text-right')}>P&amp;L</th>
          <th className={th}>Closed by</th>
        </>
      }
    >
      {orders.map((order) => (
        <ClosedRow key={order.id} order={order} onSelect={onSelect} />
      ))}
    </TableShell>
  );
}

/** A failed first load. Later poll failures keep the last rows on screen instead. */
function ListError({ message }: { message: string }): ReactElement {
  return (
    <div role="alert" className="border-hairline rounded-xl border border-dashed">
      <EmptyState
        icon={<AlertTriangle />}
        title="Couldn't load positions"
        description={`${message}. Retrying automatically.`}
      />
    </div>
  );
}

function LoadingRows(): ReactElement {
  return (
    <div className="border-hairline space-y-px overflow-hidden rounded-xl border">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex h-14 items-center gap-4 bg-white/[0.01] px-4">
          <span className="size-6 animate-pulse rounded-full bg-white/[0.06]" />
          <span className="h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
          <span className="ml-auto h-3 w-40 animate-pulse rounded bg-white/[0.04]" />
        </div>
      ))}
    </div>
  );
}
