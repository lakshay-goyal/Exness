'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { displayNameFromEmail } from '@/components/dashboard/format';
import {
  DashboardKpiCards,
  DashboardMarketCards,
  DashboardOrderTicket,
  DashboardPageHeader,
  DashboardPriceChart,
  DashboardSidebar,
  DashboardTickerStrip,
  DashboardTopbar,
  DashboardTradeDetails,
} from '@/components/dashboard/connected';
import { OrdersTable } from '@/components/dashboard/OrdersTable';
import { useMarketFeed, useTradeSync } from '@/components/dashboard/useDashboardSync';
import { useAppDispatch } from '@/lib/store/hooks';
import { closeOrder, createOrder } from '@/lib/store/slices/tradesSlice';

/**
 * Dashboard shell. All live state (quotes, positions, balance, ticket, UI) is
 * in the Redux store and every panel subscribes to its own slice, so this
 * component only renders again when the signed-in user changes.
 */
const Dashboard = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { token, isAuthenticated, user, logout } = useAuth();
  const sessionToken = isAuthenticated ? token : null;

  useMarketFeed(Boolean(sessionToken));
  useTradeSync(sessionToken);

  const handleOrder = useCallback(
    async (side: 'buy' | 'sell') => {
      if (!sessionToken) {
        router.push('/login');
        return;
      }
      try {
        await dispatch(createOrder(side)).unwrap();
        alert('Order created successfully!');
      } catch (error) {
        // ConditionError = a submit is already in flight; nothing to report.
        if (typeof error === 'string') alert(error);
      }
    },
    [dispatch, router, sessionToken],
  );

  const handleCloseOrder = useCallback(
    async (orderId: string) => {
      if (!sessionToken) {
        router.push('/login');
        return;
      }
      try {
        await dispatch(closeOrder(orderId)).unwrap();
        alert('Order closed successfully!');
      } catch (error) {
        if (typeof error === 'string') alert(error);
      }
    },
    [dispatch, router, sessionToken],
  );

  return (
    <ProtectedRoute>
      <div className="bg-background text-foreground relative flex min-h-screen">
        <DashboardSidebar email={user?.email} onLogout={logout} />

        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* ambient backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(60%_60%_at_70%_0%,rgba(139,92,246,0.07),transparent_70%)]"
          />

          <DashboardTopbar />
          <DashboardTickerStrip />

          <main className="relative flex flex-1 flex-col gap-4 p-4 sm:p-6">
            <DashboardPageHeader name={displayNameFromEmail(user?.email)} />
            <DashboardKpiCards />

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <DashboardPriceChart />
              <DashboardOrderTicket onSubmit={handleOrder} />
            </div>

            <DashboardMarketCards />
            <OrdersTable onCloseOrder={handleCloseOrder} />

            <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 px-1 pt-2 pb-2 text-[11px]">
              <span>CryptoCFD · Prices streamed from Binance book ticker</span>
              <span>CFDs are leveraged products and carry a high level of risk.</span>
            </footer>
          </main>
        </div>
      </div>

      <DashboardTradeDetails onCloseTrade={handleCloseOrder} />
    </ProtectedRoute>
  );
};

export default Dashboard;
