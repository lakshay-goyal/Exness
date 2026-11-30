import { refreshAccount } from '@repo/trading-client-state';
import { useCallback, useState } from 'react';

import { useAppDispatch } from '@/store/store';

/** Pull-to-refresh: spinner only for the gesture, data via `refreshAccount`. */
export function usePullToRefresh() {
  const dispatch = useAppDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    // Redux resolves rejected requests to an error action, which the UI renders.
    void dispatch(refreshAccount()).finally(() => setIsRefreshing(false));
  }, [dispatch]);
  return { isRefreshing, onRefresh };
}
