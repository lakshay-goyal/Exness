import { closeOrder } from '@repo/trading-client-state';
import { useCallback } from 'react';
import { Alert } from 'react-native';

import { playTradeClosedHaptic } from '@/features/trading/services/trade-haptics';
import { useAppDispatch } from '@/store/store';

export function useCloseTrade() {
  const dispatch = useAppDispatch();
  return useCallback(
    async (orderId: string) => {
      try {
        await dispatch(closeOrder(orderId)).unwrap();
        playTradeClosedHaptic();
      } catch (error) {
        // A non-string rejection means this order is already closing.
        if (typeof error === 'string') Alert.alert('Unable to close trade', error);
      }
    },
    [dispatch],
  );
}
