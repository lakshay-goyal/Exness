'use client';

import { closeOrder, createOrder } from '@repo/trading-client-state';
import {
  useBinanceMarketPriceFeed,
  useTradeAndBalancePolling,
} from '@repo/trading-client-state/trading-state-hooks';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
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
} from '@/components/dashboard/layout/StoreConnectedDashboard';
import { OrdersTable } from '@/components/dashboard/orders/OrdersTable';
import { displayNameFromEmail } from '@/components/dashboard/shared/format';
import { useAuth } from '@/context/AuthContext';
import { useAppDispatch } from '@/lib/store/hooks';

/**
 * Dashboard shell. All live state (quotes, positions, balance, ticket, UI) is
 * in the Redux store and every panel subscribes to its own slice, so this
 * component only renders again when the signed-in user changes.
 */
const Dashboard = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, logout } = useAuth();

  // Live quotes stream while signed in; trades + balance poll for the session.
  useBinanceMarketPriceFeed(isAuthenticated);
  useTradeAndBalancePolling();

  const handleOrder = useCallback(
    async (side: 'buy' | 'sell') => {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }
      try {
        await dispatch(createOrder({ side })).unwrap();
        alert('Order created successfully!');
      } catch (error) {
        // ConditionError = a submit is already in flight; nothing to report.
        if (typeof error === 'string') alert(error);
      }
    },
    [dispatch, router, isAuthenticated],
  );

  const handleCloseOrder = useCallback(
    async (orderId: string) => {
      if (!isAuthenticated) {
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
    [dispatch, router, isAuthenticated],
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
              <DashboardOrderTicket
                onSubmit={(side) => {
                  void handleOrder(side);
                }}
              />
            </div>

            <DashboardMarketCards />
            <OrdersTable
              onCloseOrder={(id) => {
                void handleCloseOrder(id);
              }}
            />

            <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 px-1 pt-2 pb-2 text-[11px]">
              <span>CryptoCFD · Prices streamed from Binance book ticker</span>
              <span>CFDs are leveraged products and carry a high level of risk.</span>
            </footer>
          </main>
        </div>
      </div>

      <DashboardTradeDetails
        onCloseTrade={(id) => {
          void handleCloseOrder(id);
        }}
      />
    </ProtectedRoute>
  );
};

export default Dashboard;
