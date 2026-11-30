import {
  selectAssetForSymbol,
  selectMarket,
  selectMarketConnected,
} from '@repo/trading-client-state';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { playSubtleTapHaptic } from '@/features/trading/services/trade-haptics';
import { useAppDispatch, useAppSelector } from '@/store/store';

import { MarketTradeDetailsView } from '../markets/MarketTradeDetailsView';
import { DashboardTabFrame } from '../shared/DashboardTabFrame';
import { getMarketName } from '../shared/format';

export function CryptoDetailsScreen() {
  const params = useLocalSearchParams();
  const symbolParam = params.symbol;
  const symbol = useMemo(() => {
    const rawSymbol = Array.isArray(symbolParam) ? symbolParam[0] : symbolParam;
    return rawSymbol ? decodeURIComponent(rawSymbol) : '';
  }, [symbolParam]);
  const market = useAppSelector((state) => selectAssetForSymbol(state, symbol));
  const isWaitingForPrices = !useAppSelector(selectMarketConnected);
  const closeDetails = useCallback(() => {
    playSubtleTapHaptic();

    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/wallet');
  }, []);
  const screenTitle = market ? getMarketName(market.symbol) : 'Market';
  const dispatch = useAppDispatch();
  const marketSymbol = market?.symbol ?? null;

  // The ticket is shared; entering another market clears its take profit and stop loss.
  useEffect(() => {
    if (marketSymbol) dispatch(selectMarket(marketSymbol));
  }, [dispatch, marketSymbol]);

  if (!market) {
    return (
      <>
        <Stack.Screen options={{ title: screenTitle }} />
        <DashboardTabFrame includeTopSafeArea={false}>
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#A594F7" />
            <Text className="mt-3 text-center text-[14px] font-bold text-[#9A9A9A]">
              {isWaitingForPrices
                ? 'Waiting for live crypto prices'
                : 'Market details are unavailable'}
            </Text>
          </View>
        </DashboardTabFrame>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: screenTitle }} />
      <MarketTradeDetailsView market={market} onClose={closeDetails} />
    </>
  );
}
