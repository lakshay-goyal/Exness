'use client';

import {
  selectClosedCount,
  selectClosedLoading,
  selectOpenCount,
  selectOpenLoading,
} from '@repo/trading-client-state';
import { History, Layers } from 'lucide-react';
import { type ReactElement, useCallback } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { ordersTabChanged, tradeSelected } from '@/lib/store/slices/uiSlice';

import type { TradeSelection } from '../shared/types';
import { Panel, PanelHeader, Segmented } from '../shared/ui';
import { ClosedHistory } from './table/ClosedHistory';
import { OpenPositions } from './table/OpenPositions';
import { PnlSummary } from './table/PnlSummary';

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

export { SidePill } from './table/cells';
