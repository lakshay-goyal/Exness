import type {
  SelectedTradeDetails,
  TradeKind,
} from '@repo/shared-contracts/mobile-trading-client/features/dashboard/orders/trade-details';
import {
  type AccountMetrics,
  type CloseOrder,
  type CryptoAsset,
  findAssetForSymbol,
  type OpenOrder,
  type TradeSelection,
} from '@repo/trading-client-state';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { playSubtleTapHaptic } from '@/features/trading/services/trade-haptics';

import { formatSignedCurrency } from '../shared/format';
import { InfoCard } from '../shared/InfoCard';
import { StyledAnimatedView, TabEaseItem } from '../shared/tab-animation';
import { ClosedTradeCard } from './ClosedTradeCard';
import { TradeCard } from './TradeCard';
import { TradeDetailsModal } from './TradeDetailsModal';
import { TradeKindTabs } from './TradeKindTabs';

export function TradesTab({
  assets,
  closedOrders,
  closingIds,
  closedError,
  isLoading,
  isRefreshing,
  metrics,
  onCloseTrade,
  onRefresh,
  openError,
  openOrders,
}: {
  assets: Record<string, CryptoAsset>;
  closedOrders: CloseOrder[];
  closingIds: string[];
  closedError: string | null;
  openError: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  metrics: AccountMetrics;
  onCloseTrade: (orderId: string) => void | Promise<void>;
  onRefresh: () => void;
  openOrders: OpenOrder[];
}) {
  const [kind, setKind] = useState<TradeKind>('open');
  const [selectedTrade, setSelectedTrade] = useState<TradeSelection | null>(null);
  const contentTransition = useRef(new Animated.Value(1)).current;
  const contentDirection = useRef(1);
  const scrollViewRef = useRef<ScrollView>(null);
  const isOpen = kind === 'open';
  const openPnl = metrics.floatingPnl;
  const closedPnl = metrics.realizedPnl;
  const visibleCount = isOpen ? openOrders.length : closedOrders.length;
  const errorMessage = isOpen ? openError : closedError;
  const selectedTradeDetails = useMemo((): SelectedTradeDetails | null => {
    if (!selectedTrade) return null;

    if (selectedTrade.status === 'open') {
      const trade = openOrders.find((item) => item.id === selectedTrade.id);
      return trade
        ? { status: 'open', trade, asset: findAssetForSymbol(trade.symbol, assets) ?? null }
        : null;
    }

    const trade = closedOrders.find((item) => item.id === selectedTrade.id);
    return trade ? { status: 'closed', trade } : null;
  }, [assets, closedOrders, openOrders, selectedTrade]);
  const selectedIsClosing =
    selectedTradeDetails?.status === 'open' && closingIds.includes(selectedTradeDetails.trade.id);

  const closeSelectedTrade = useCallback(
    (orderId: string) => {
      void onCloseTrade(orderId);
      setSelectedTrade(null);
    },
    [onCloseTrade],
  );
  // Stable so memoized closed cards skip the per-price-flush re-render.
  const selectClosedTrade = useCallback((id: string) => {
    setSelectedTrade({ status: 'closed', id });
  }, []);
  const switchTradeKind = useCallback(
    (nextKind: TradeKind) => {
      if (nextKind === kind) return;

      contentDirection.current = nextKind === 'closed' ? 1 : -1;
      contentTransition.stopAnimation();
      contentTransition.setValue(0);
      scrollViewRef.current?.scrollTo({ animated: true, y: 0 });
      setKind(nextKind);
      playSubtleTapHaptic();
    },
    [contentTransition, kind],
  );
  const contentTranslateX = contentTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [contentDirection.current * 26, 0],
  });
  const contentScale = contentTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [0.985, 1],
  });

  useEffect(() => {
    const animation = Animated.timing(contentTransition, {
      duration: 240,
      easing: Easing.out(Easing.cubic),
      toValue: 1,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [contentTransition, kind]);

  return (
    <>
      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        contentContainerClassName="px-6 pb-28 pt-5"
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <TabEaseItem className="flex-row items-center justify-between">
          <View>
            <Text className="text-[28px] font-black text-white">Trade</Text>
            <Text className="mt-2 text-[16px] font-bold text-[#9A9A9A]">
              {isOpen
                ? 'Positions currently live in the market.'
                : 'Completed positions and realized returns.'}
            </Text>
          </View>
        </TabEaseItem>

        <TradeKindTabs kind={kind} onChange={switchTradeKind} />

        <TabEaseItem delay={95}>
          <StyledAnimatedView
            style={{
              opacity: contentTransition,
              transform: [{ translateX: contentTranslateX }, { scale: contentScale }],
            }}
          >
            <View className="mt-6 flex-row gap-3">
              <InfoCard
                label={isOpen ? 'Open Value' : 'Realized'}
                tone={(isOpen ? openPnl : closedPnl) >= 0 ? 'up' : 'down'}
                value={isOpen ? formatSignedCurrency(openPnl) : formatSignedCurrency(closedPnl)}
              />
              <InfoCard
                label={isOpen ? 'Open Count' : 'Closed Count'}
                tone="up"
                value={`${visibleCount}`}
              />
            </View>

            <View className="mt-6 gap-4">
              {isLoading && visibleCount === 0 ? (
                <View className="items-center rounded-[18px] bg-[#292C2B] px-5 py-8">
                  <ActivityIndicator color="#A594F7" />
                  <Text className="mt-3 text-center text-[14px] font-bold text-[#9A9A9A]">
                    Loading trades
                  </Text>
                </View>
              ) : errorMessage && visibleCount === 0 ? (
                <View className="rounded-[18px] bg-[#3A2328] px-5 py-8">
                  <Text className="text-center text-[14px] font-bold text-[#FF8C99]">
                    {errorMessage}
                  </Text>
                </View>
              ) : visibleCount === 0 ? (
                <View className="rounded-[18px] bg-[#292C2B] px-5 py-8">
                  <Text className="text-center text-[15px] font-bold text-[#9A9A9A]">
                    {isOpen ? 'No open trades.' : 'No closed trades.'}
                  </Text>
                </View>
              ) : isOpen ? (
                openOrders.map((trade) => (
                  <TradeCard
                    key={trade.id}
                    asset={findAssetForSymbol(trade.symbol, assets) ?? null}
                    isClosing={closingIds.includes(trade.id)}
                    onClose={() => {
                      void onCloseTrade(trade.id);
                    }}
                    onPress={() => setSelectedTrade({ status: 'open', id: trade.id })}
                    trade={trade}
                  />
                ))
              ) : (
                closedOrders.map((trade) => (
                  <ClosedTradeCard key={trade.id} onSelect={selectClosedTrade} trade={trade} />
                ))
              )}
            </View>
          </StyledAnimatedView>
        </TabEaseItem>
      </ScrollView>

      <TradeDetailsModal
        isClosing={selectedIsClosing}
        onCloseTrade={closeSelectedTrade}
        onDismiss={() => setSelectedTrade(null)}
        selectedTrade={selectedTradeDetails}
      />
    </>
  );
}
