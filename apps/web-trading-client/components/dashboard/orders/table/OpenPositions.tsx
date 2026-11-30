'use client';

import type { SelectHandler } from '@repo/shared-contracts/web-trading-client/components/dashboard/orders/OrdersTable';
import {
  selectClosingIds,
  selectLiveOpenOrders,
  selectOpenError,
  selectOpenLoading,
} from '@repo/trading-client-state';
import { Inbox } from 'lucide-react';
import { type ReactElement } from 'react';

import { useAppSelector } from '@/lib/store/hooks';

import { cx } from '../../shared/format';
import { OrderRowsSkeleton } from '../../shared/LoadingSkeletons';
import { EmptyState } from '../../shared/ui';
import { ListError } from './ListError';
import { OpenRow } from './OpenRow';
import { th } from './table-styles';
import { TableShell } from './TableShell';

export function OpenPositions({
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

  if (loading && orders.length === 0) return <OrderRowsSkeleton />;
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
