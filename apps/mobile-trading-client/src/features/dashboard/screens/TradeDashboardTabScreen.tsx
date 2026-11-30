import {
  selectAccountMetrics,
  selectAssetsMap,
  selectClosedError,
  selectClosedLoading,
  selectClosedOrders,
  selectClosingIds,
  selectLiveOpenOrders,
  selectOpenError,
  selectOpenLoading,
} from '@repo/trading-client-state';

import { useAppSelector } from '@/store/store';

import { useCloseTrade } from '../hooks/use-close-trade';
import { usePullToRefresh } from '../hooks/use-pull-to-refresh';
import { TradesTab } from '../orders/TradesTab';
import { DashboardTabFrame } from '../shared/DashboardTabFrame';
import { FocusedTabAnimationProvider, useFocusedTabAnimationKey } from '../shared/tab-animation';

export function TradeDashboardTabScreen() {
  const openOrders = useAppSelector(selectLiveOpenOrders);
  const closedOrders = useAppSelector(selectClosedOrders);
  const assets = useAppSelector(selectAssetsMap);
  const closingIds = useAppSelector(selectClosingIds);
  const metrics = useAppSelector(selectAccountMetrics);
  const isLoading = useAppSelector(
    (state) => selectOpenLoading(state) || selectClosedLoading(state),
  );
  const openError = useAppSelector(selectOpenError);
  const closedError = useAppSelector(selectClosedError);
  const onCloseTrade = useCloseTrade();
  const { isRefreshing, onRefresh } = usePullToRefresh();
  const animationKey = useFocusedTabAnimationKey();

  return (
    <FocusedTabAnimationProvider value={animationKey}>
      <DashboardTabFrame>
        <TradesTab
          assets={assets}
          closedOrders={closedOrders}
          closingIds={closingIds}
          closedError={closedError}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          metrics={metrics}
          onCloseTrade={onCloseTrade}
          onRefresh={onRefresh}
          openError={openError}
          openOrders={openOrders}
        />
      </DashboardTabFrame>
    </FocusedTabAnimationProvider>
  );
}
