import {
  selectAccountError,
  selectAccountMetrics,
  selectClosedCount,
  selectOpenLoading,
  selectSessionUser,
} from '@repo/trading-client-state';

import { useAppSelector } from '@/store/store';

import { useDashboardActions } from '../context/dashboard-actions';
import { usePullToRefresh } from '../hooks/use-pull-to-refresh';
import { ProfileTab } from '../profile/ProfileTab';
import { DashboardTabFrame } from '../shared/DashboardTabFrame';
import { FocusedTabAnimationProvider, useFocusedTabAnimationKey } from '../shared/tab-animation';

export function ProfileDashboardTabScreen() {
  const { onLogout } = useDashboardActions();
  const metrics = useAppSelector(selectAccountMetrics);
  const closedCount = useAppSelector(selectClosedCount);
  const user = useAppSelector(selectSessionUser);
  const isLoading = useAppSelector(selectOpenLoading);
  const errorMessage = useAppSelector(selectAccountError);
  const { isRefreshing, onRefresh } = usePullToRefresh();
  const animationKey = useFocusedTabAnimationKey();

  return (
    <FocusedTabAnimationProvider value={animationKey}>
      <DashboardTabFrame>
        <ProfileTab
          closedCount={closedCount}
          errorMessage={errorMessage}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          metrics={metrics}
          onLogout={onLogout}
          onRefresh={onRefresh}
          user={user}
        />
      </DashboardTabFrame>
    </FocusedTabAnimationProvider>
  );
}
