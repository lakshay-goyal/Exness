import { type CloseOrder } from '@repo/trading-client-state';
import { memo } from 'react';
import { Text, View } from 'react-native';

import { PressableScaleMotion } from '@/shared/ui/PressMotion';

import { formatCurrency, formatDate, formatSignedCurrency } from '../shared/format';
import { TradeMetric } from './TradeMetric';

/**
 * Memoized: the Trade screen re-renders on every live-price flush, but a closed
 * trade never changes, so with a stable `onSelect` the history list is skipped.
 */
export const ClosedTradeCard = memo(function ClosedTradeCard({
  onSelect,
  trade,
}: {
  onSelect: (orderId: string) => void;
  trade: CloseOrder;
}) {
  const { pnl } = trade;
  const isPositive = pnl >= 0;
  const symbol = `${trade.symbol}/USD`;

  return (
    <PressableScaleMotion
      accessibilityRole="button"
      className="rounded-[22px] bg-[#292C2B] px-5 py-5"
      onPress={() => onSelect(trade.id)}
    >
      <View className="flex-row items-start justify-between">
        <View>
          <View className="flex-row items-center gap-2">
            <Text className="text-[20px] font-black text-white">{symbol}</Text>
            <View className="rounded-full bg-[#343635] px-3 py-1">
              <Text className="text-[12px] font-black text-[#BDBDBD]">{trade.type}</Text>
            </View>
          </View>
          <Text className="mt-1 text-[14px] font-bold text-[#9A9A9A]">
            {trade.volume} {trade.symbol} | {formatDate(trade.closeTime)}
          </Text>
        </View>
        <Text
          className={`text-[20px] font-black ${isPositive ? 'text-[#28E978]' : 'text-[#FF5366]'}`}
        >
          {formatSignedCurrency(pnl)}
        </Text>
      </View>

      <View className="mt-5 h-px bg-[#3A3E3C]" />

      <View className="mt-5 flex-row justify-between">
        <TradeMetric label="Entry" value={formatCurrency(trade.openPrice)} />
        <TradeMetric alignRight label="Exit" value={formatCurrency(trade.closePrice)} />
      </View>
    </PressableScaleMotion>
  );
});
