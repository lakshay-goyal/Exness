import {
  selectAccountMetrics,
  selectSessionUser,
  selectSortedAssets,
} from '@repo/trading-client-state';

import { useAppSelector } from '@/store/store';

import { usePullToRefresh } from '../hooks/use-pull-to-refresh';
import { DashboardTabFrame } from '../shared/DashboardTabFrame';
import { FocusedTabAnimationProvider, useFocusedTabAnimationKey } from '../shared/tab-animation';
import { WalletTab } from '../wallet/WalletTab';

export function WalletDashboardTabScreen() {
  const metrics = useAppSelector(selectAccountMetrics);
  const markets = useAppSelector(selectSortedAssets);
  const user = useAppSelector(selectSessionUser);
  const { isRefreshing, onRefresh } = usePullToRefresh();
  const animationKey = useFocusedTabAnimationKey();

  return (
    <FocusedTabAnimationProvider value={animationKey}>
      <DashboardTabFrame>
        <WalletTab
          isRefreshing={isRefreshing}
          markets={markets}
          metrics={metrics}
          onRefresh={onRefresh}
          user={user}
        />
      </DashboardTabFrame>
    </FocusedTabAnimationProvider>
  );
}
