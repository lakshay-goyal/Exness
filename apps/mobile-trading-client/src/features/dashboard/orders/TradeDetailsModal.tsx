import type { SelectedTradeDetails } from '@repo/shared-contracts/mobile-trading-client/features/dashboard/orders/trade-details';
import { getOrderMargin } from '@repo/trading-client-state';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { PressableScaleMotion } from '@/shared/ui/PressMotion';

import {
  formatCloseReason,
  formatCurrency,
  formatDateTime,
  formatSignedCurrency,
} from '../shared/format';
import { InfoCard } from '../shared/InfoCard';

function DetailRow({ label, tone, value }: { label: string; tone?: 'up' | 'down'; value: string }) {
  const valueClass =
    tone === 'up' ? 'text-[#28E978]' : tone === 'down' ? 'text-[#FF5366]' : 'text-white';

  return (
    <View className="border-b border-[#383B39] py-3">
      <Text className="text-[12px] font-extrabold text-[#858585] uppercase">{label}</Text>
      <Text className={`mt-1 text-[16px] font-black ${valueClass}`}>{value}</Text>
    </View>
  );
}

export function TradeDetailsModal({
  isClosing,
  onCloseTrade,
  onDismiss,
  selectedTrade,
}: {
  isClosing: boolean;
  onCloseTrade: (orderId: string) => void;
  onDismiss: () => void;
  selectedTrade: SelectedTradeDetails | null;
}) {
  if (!selectedTrade) return null;

  const { trade } = selectedTrade;
  const isOpen = selectedTrade.status === 'open';
  const { openPrice, leverage, pnl } = trade;
  const margin = getOrderMargin(trade);
  const side = trade.type;
  const symbol = `${trade.symbol}/USD`;
  const slippage = trade.slippage ?? null;
  const currentOrClosePrice =
    selectedTrade.status === 'open'
      ? selectedTrade.trade.currentPrice
      : selectedTrade.trade.closePrice;

  return (
    <Modal animationType="fade" transparent visible onRequestClose={onDismiss}>
      <View className="flex-1 justify-end bg-black/65">
        <Pressable className="flex-1" onPress={onDismiss} />
        <View className="max-h-[84%] rounded-t-[28px] bg-[#1F2221] px-6 pt-5 pb-8">
          <View className="mb-4 h-1.5 w-14 self-center rounded-full bg-[#444846]" />
          <View className="flex-row items-start justify-between gap-4">
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <Text className="text-[24px] font-black text-white">{symbol}</Text>
                <View
                  className={`rounded-full px-3 py-1 ${isOpen ? 'bg-[#235638]' : 'bg-[#343635]'}`}
                >
                  <Text
                    className={`text-[12px] font-black ${
                      isOpen ? 'text-[#28E978]' : 'text-[#BDBDBD]'
                    }`}
                  >
                    {isOpen ? 'Open' : 'Closed'}
                  </Text>
                </View>
              </View>
              <Text className="mt-1 text-[14px] font-bold text-[#9A9A9A]">
                {side} | {trade.volume} {trade.symbol} | {leverage}x
              </Text>
            </View>
            <PressableScaleMotion
              accessibilityRole="button"
              className="h-10 w-10 items-center justify-center rounded-full bg-[#292C2B]"
              onPress={onDismiss}
            >
              <Text className="text-[18px] font-black text-white">x</Text>
            </PressableScaleMotion>
          </View>

          <View className="mt-5 flex-row gap-3">
            <InfoCard
              label={isOpen ? 'Floating P/L' : 'Realized P/L'}
              tone={pnl >= 0 ? 'up' : 'down'}
              value={formatSignedCurrency(pnl)}
            />
            <InfoCard
              label={isOpen ? 'Trade Price' : 'Close Price'}
              value={formatCurrency(currentOrClosePrice)}
            />
          </View>

          <ScrollView className="mt-5" showsVerticalScrollIndicator={false}>
            <View className="rounded-[20px] bg-[#292C2B] px-5">
              <DetailRow label="Order ID" value={trade.id} />
              <DetailRow label="Side" value={side} />
              <DetailRow label="Open price" value={formatCurrency(openPrice)} />
              {selectedTrade.status === 'open' ? (
                <>
                  <DetailRow
                    label="Current price"
                    value={formatCurrency(selectedTrade.trade.currentPrice)}
                  />
                  <DetailRow
                    label="Market price"
                    value={formatCurrency(selectedTrade.asset?.price)}
                  />
                  <DetailRow label="Bid" value={formatCurrency(selectedTrade.asset?.bid)} />
                  <DetailRow label="Ask" value={formatCurrency(selectedTrade.asset?.ask)} />
                </>
              ) : (
                <>
                  <DetailRow
                    label="Close price"
                    value={formatCurrency(selectedTrade.trade.closePrice)}
                  />
                  <DetailRow
                    label="Closed by"
                    value={formatCloseReason(selectedTrade.trade.closeReason)}
                  />
                </>
              )}
              <DetailRow label="Take profit" value={formatCurrency(trade.takeProfit)} />
              <DetailRow label="Stop loss" value={formatCurrency(trade.stopLoss)} />
              <DetailRow label="Slippage" value={slippage === null ? '--' : `${slippage}%`} />
              <DetailRow label="Margin" value={formatCurrency(margin)} />
              <DetailRow label="Open time" value={formatDateTime(trade.openTime)} />
              {selectedTrade.status === 'closed' ? (
                <DetailRow
                  label="Close time"
                  value={formatDateTime(selectedTrade.trade.closeTime)}
                />
              ) : null}
            </View>

            {isOpen ? (
              <PressableScaleMotion
                accessibilityRole="button"
                className="mt-5 h-14 items-center justify-center rounded-[18px] bg-[#4A242B]"
                disabled={isClosing}
                onPress={() => onCloseTrade(trade.id)}
              >
                <Text className="text-[15px] font-black text-[#FF8C99]">
                  {isClosing ? 'Closing trade...' : 'Close trade'}
                </Text>
              </PressableScaleMotion>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
