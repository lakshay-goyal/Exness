import type { DashboardActions } from '@repo/shared-contracts/mobile-trading-client/features/dashboard/context/dashboard-actions';
import {
  useBinanceMarketPriceFeed,
  useTradeAndBalancePolling,
} from '@repo/trading-client-state/trading-state-hooks';
import type { ReactNode } from 'react';
import { createContext, useContext, useMemo } from 'react';

import { useAppActive } from '@/shared/platform/use-app-active';

const DashboardActionsContext = createContext<DashboardActions | null>(null);

export function useDashboardActions() {
  const context = useContext(DashboardActionsContext);

  if (!context) {
    throw new Error('Dashboard tab screens must be rendered inside DashboardTabsProvider.');
  }

  return context;
}

/**
 * Runs the live feeds for the dashboard while the app is in the foreground:
 * the Binance quote stream and the trades + balance poll. All data lives in
 * the store; screens subscribe to the slices they render.
 */
export function DashboardTabsProvider({
  children,
  onLogout,
}: {
  children: ReactNode;
  onLogout: () => void;
}) {
  const appActive = useAppActive();
  useBinanceMarketPriceFeed(appActive);
  useTradeAndBalancePolling({ paused: !appActive });

  const actions = useMemo<DashboardActions>(() => ({ onLogout }), [onLogout]);

  return (
    <DashboardActionsContext.Provider value={actions}>{children}</DashboardActionsContext.Provider>
  );
}
