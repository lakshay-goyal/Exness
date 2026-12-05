'use client';

import type { Trade } from '@repo/shared-contracts/web-trading-client/components/dashboard/orders/TradeDetails';
import { getOrderMargin } from '@repo/trading-client-state';
import { X } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useEffect } from 'react';

import {
  cx,
  formatCloseReason,
  formatCurrency,
  formatDateTime,
  formatMarketPrice,
  formatNumber,
  getMarketCode,
} from '../shared/format';
import { CoinGlyph, LiveDot } from '../shared/ui';
import { SidePill } from './OrdersTable';

const pnlNode = (pnl: number) => (
  <span className={pnl >= 0 ? 'text-profit' : 'text-loss'}>
    {pnl >= 0 ? '+' : ''}
    {formatCurrency(pnl)}
  </span>
);

/** Slide-over drawer with full trade details (open or closed). */
export function TradeDetails({
  trade,
  closeLoading,
  onDismiss,
  onCloseTrade,
}: {
  trade: Trade | null;
  closeLoading: boolean;
  onDismiss: () => void;
  onCloseTrade: (orderId: string) => void;
}): ReactElement {
  useEffect(() => {
    if (!trade) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trade, onDismiss]);

  // Same rule as the engine and the rest of the UI (full notional is reserved).
  const margin = trade ? getOrderMargin(trade) : null;

  const details: Array<{ label: string; value: ReactNode }> = trade
    ? [
        { label: 'Order ID', value: trade.id },
        { label: 'Status', value: formatCloseReason(trade.status) },
        { label: 'Symbol', value: trade.symbol },
        { label: 'Side', value: trade.type },
        { label: 'Volume', value: formatNumber(trade.volume) },
        { label: 'Leverage', value: `${trade.leverage}x` },
        { label: 'Open price', value: formatMarketPrice(trade.openPrice) },
        ...(trade.status === 'open'
          ? [
              { label: 'Current price', value: formatMarketPrice(trade.currentPrice) },
              { label: 'Floating P/L', value: pnlNode(trade.pnl) },
            ]
          : [
              { label: 'Close price', value: formatMarketPrice(trade.closePrice) },
              { label: 'Realized P/L', value: pnlNode(trade.pnl) },
            ]),
        { label: 'Take profit', value: formatMarketPrice(trade.takeProfit) },
        { label: 'Stop loss', value: formatMarketPrice(trade.stopLoss) },
        {
          label: 'Slippage',
          value:
            trade.slippage === null || trade.slippage === undefined
              ? '--'
              : `${formatNumber(trade.slippage)}%`,
        },
        { label: 'Reserved margin', value: formatCurrency(margin) },
        { label: 'Open time', value: formatDateTime(trade.openTime) },
        ...(trade.status === 'closed'
          ? [
              { label: 'Close time', value: formatDateTime(trade.closeTime) },
              { label: 'Closed by', value: formatCloseReason(trade.closeReason) },
            ]
          : []),
      ]
    : [];

  const open = trade !== null;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onDismiss}
        className={cx(
          'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Trade details"
        aria-hidden={!open}
        className={cx(
          'bg-sidebar fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/[0.07] shadow-[-24px_0_64px_-16px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'translate-x-0' : 'pointer-events-none translate-x-full',
        )}
      >
        {trade ? (
          <>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(100%_100%_at_100%_0%,rgba(255,255,255,0.06),transparent_60%)]" />
            <div className="relative flex items-start justify-between gap-4 border-b border-white/[0.06] p-5 sm:p-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="neu-sm flex size-12 items-center justify-center rounded-2xl">
                  <CoinGlyph symbol={trade.symbol} size="md" />
                </span>
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <SidePill type={trade.type} />
                    {trade.status === 'open' ? (
                      <span className="text-profit inline-flex items-center gap-1.5 text-[11px]">
                        <LiveDot /> Live
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-zinc-400">
                        Closed
                      </span>
                    )}
                  </div>
                  <h3 className="truncate text-lg font-medium text-zinc-50">
                    {getMarketCode(trade.symbol)}/USDC · {trade.type}
                  </h3>
                  <p className="text-muted-foreground mt-0.5 truncate font-mono text-[11px]">
                    {trade.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close trade details"
                className="border-hairline flex size-8 shrink-0 items-center justify-center rounded-lg border text-zinc-400 transition-colors hover:bg-white/[0.04] hover:text-zinc-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="relative min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { k: 'Open', v: formatMarketPrice(trade.openPrice) },
                  {
                    k: trade.status === 'open' ? 'Current' : 'Close',
                    v:
                      trade.status === 'open'
                        ? formatMarketPrice(trade.currentPrice)
                        : formatMarketPrice(trade.closePrice),
                  },
                  { k: 'P/L', v: pnlNode(trade.pnl) },
                  { k: 'Margin', v: formatCurrency(margin) },
                ].map((cell) => (
                  <div key={cell.k} className="neu-inset rounded-xl p-3.5">
                    <p className="text-muted-foreground text-xs">{cell.k}</p>
                    <p className="tabular mt-1 truncate font-mono text-base font-medium text-zinc-100">
                      {cell.v}
                    </p>
                  </div>
                ))}
              </div>

              <dl className="border-hairline mt-5 divide-y divide-white/[0.05] rounded-xl border">
                {details.map((item) => (
                  <div
                    key={item.label}
                    className="flex min-w-0 items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <dt className="text-muted-foreground shrink-0 text-sm">{item.label}</dt>
                    <dd className="tabular min-w-0 truncate text-right font-mono text-[13px] text-zinc-200">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative flex justify-end gap-2 border-t border-white/[0.06] p-5 sm:p-6">
              <button
                type="button"
                onClick={onDismiss}
                className="neu-sm neu-pressable h-10 rounded-xl px-4 text-sm font-medium text-zinc-200"
              >
                Close
              </button>
              {trade.status === 'open' ? (
                <button
                  type="button"
                  onClick={() => onCloseTrade(trade.id)}
                  disabled={closeLoading}
                  className="h-10 rounded-xl bg-gradient-to-b from-rose-400 to-rose-600 px-4 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_24px_-10px_rgba(244,63,94,0.8)] transition-opacity disabled:opacity-50"
                >
                  {closeLoading ? 'Closing...' : 'Close trade'}
                </button>
              ) : null}
            </div>
          </>
        ) : null}
      </aside>
    </>
  );
}
