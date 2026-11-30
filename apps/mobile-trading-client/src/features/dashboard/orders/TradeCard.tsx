import { type CryptoAsset, getOrderMargin, type OpenOrder } from '@repo/trading-client-state';
import { Pressable, Text, View } from 'react-native';

import { PressableScaleMotion } from '@/shared/ui/PressMotion';

import { formatCurrency, formatPercent, formatSignedCurrency } from '../shared/format';
import { TradeMetric } from './TradeMetric';

export function TradeCard({
  asset,
  isClosing,
  onClose,
  onPress,
  trade,
}: {
  asset: CryptoAsset | null;
  isClosing: boolean;
  onClose: () => void;
  onPress: () => void;
  trade: OpenOrder;
}) {
  const { openPrice, currentPrice, pnl } = trade;
  const bidPrice = asset?.bid ?? null;
  const askPrice = asset?.ask ?? null;
  const marketPrice = asset?.price ?? currentPrice;
  const pnlPct = openPrice > 0 ? (pnl / (openPrice * trade.volume)) * 100 : 0;
  const side = trade.type;
  const symbol = `${trade.symbol}/USD`;

  return (
    <PressableScaleMotion
      accessibilityRole="button"
      className="rounded-[22px] bg-[#292C2B] px-5 py-5"
      onPress={onPress}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <View className="flex-row items-center gap-2">
            <Text className="text-[20px] font-black text-white">{symbol}</Text>
            <View className="rounded-full bg-[#235638] px-3 py-1">
              <Text className="text-[12px] font-black text-[#28E978]">{side}</Text>
            </View>
          </View>
          <Text className="mt-1 text-[14px] font-bold text-[#9A9A9A]">
            {trade.volume} {trade.symbol} | {trade.leverage}x
          </Text>
        </View>
        <View className="items-end">
          <Text
            className={`text-[20px] font-black ${pnl >= 0 ? 'text-[#28E978]' : 'text-[#FF5366]'}`}
          >
            {formatSignedCurrency(pnl)}
          </Text>
          <Text
            className={`mt-1 text-[14px] font-black ${
              pnl >= 0 ? 'text-[#28E978]' : 'text-[#FF5366]'
            }`}
          >
            {formatPercent(pnlPct)}
          </Text>
          <Pressable
            accessibilityRole="button"
            className="mt-3 h-9 items-center justify-center rounded-full bg-[#4A242B] px-4 active:opacity-75"
            disabled={isClosing}
            onPress={(event) => {
              event.stopPropagation();
              onClose();
            }}
          >
            <Text className="text-[12px] font-black text-[#FF8C99]">
              {isClosing ? 'Closing...' : 'Close'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View className="mt-5 h-px bg-[#3A3E3C]" />

      <View className="mt-5 flex-row justify-between">
        <TradeMetric label="Entry" value={formatCurrency(openPrice)} />
        <TradeMetric label="Trade" value={formatCurrency(marketPrice)} />
        <TradeMetric alignRight label="Margin" value={formatCurrency(getOrderMargin(trade))} />
      </View>

      <View className="mt-4 flex-row justify-between rounded-[14px] bg-[#222524] px-3 py-3">
        <TradeMetric label="Bid" value={formatCurrency(bidPrice)} />
        <TradeMetric alignRight label="Ask" value={formatCurrency(askPrice)} />
      </View>
    </PressableScaleMotion>
  );
}
