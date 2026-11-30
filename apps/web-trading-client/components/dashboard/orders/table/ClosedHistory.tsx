'use client';

import type { SelectHandler } from '@repo/shared-contracts/web-trading-client/components/dashboard/orders/OrdersTable';
import {
  selectClosedError,
  selectClosedLoading,
  selectClosedOrders,
} from '@repo/trading-client-state';
import { History } from 'lucide-react';
import { type ReactElement } from 'react';

import { useAppSelector } from '@/lib/store/hooks';

import { cx } from '../../shared/format';
import { OrderRowsSkeleton } from '../../shared/LoadingSkeletons';
import { EmptyState } from '../../shared/ui';
import { ClosedRow } from './ClosedRow';
import { ListError } from './ListError';
import { th } from './table-styles';
import { TableShell } from './TableShell';

export function ClosedHistory({ onSelect }: { onSelect: SelectHandler }): ReactElement {
  const orders = useAppSelector(selectClosedOrders);
  const loading = useAppSelector(selectClosedLoading);
  const error = useAppSelector(selectClosedError);

  if (loading && orders.length === 0) return <OrderRowsSkeleton />;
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
