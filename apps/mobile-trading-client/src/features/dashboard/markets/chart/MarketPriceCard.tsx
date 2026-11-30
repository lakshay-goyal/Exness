import type { ChartPoint } from '@repo/shared-contracts/mobile-trading-client/features/dashboard/markets/chart/chart-point';
import { type CryptoAsset } from '@repo/trading-client-state';
import { Link } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, Text, useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { playSubtleTapHaptic } from '@/features/trading/services/trade-haptics';
import type { CandleInterval } from '@/features/trading/services/trading-api';
import { PressableScaleMotion } from '@/shared/ui/PressMotion';

import { formatCurrency, formatPercent, getPriceDigits } from '../../shared/format';
import { ChartIntervalTabs } from './ChartIntervalTabs';
import { useMarketCandles } from './use-market-candles';

export function MarketPriceCard({ market }: { market: CryptoAsset }) {
  const { width } = useWindowDimensions();
  const priceDigits = getPriceDigits(market.price);
  const spread = Math.max(market.ask - market.bid, 0);
  const chartWidth = Math.max(Math.min(width, 520) - 92, 250);
  const {
    selectedInterval,
    setSelectedInterval,
    chartData,
    chartLoading,
    chartError,
    setChartRetry,
  } = useMarketCandles(market.symbol, priceDigits);
  const chartValues = chartData.map((point) => point.value);
  const dataMax = chartValues.length ? Math.max(...chartValues) : 0;
  const dataMin = chartValues.length ? Math.min(...chartValues) : 0;
  const chartPadding = Math.max((dataMax - dataMin) * 0.15, dataMax * 0.002, 1);
  const yAxisOffset = Math.max(dataMin - chartPadding, 0);
  const chartMaxValue = Math.max(dataMax - yAxisOffset + chartPadding, 1);

  const switchChartInterval = useCallback(
    (nextInterval: CandleInterval) => {
      if (nextInterval === selectedInterval) return;

      setSelectedInterval(nextInterval);
      playSubtleTapHaptic();
    },
    [selectedInterval, setSelectedInterval],
  );

  return (
    <Link.AppleZoomTarget>
      <View collapsable={false} className="rounded-[22px] bg-[#292C2B] px-4 py-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[12px] font-extrabold text-[#858585] uppercase">
              Market price
            </Text>
            <Text className="mt-1 text-[24px] font-black text-white">
              {formatCurrency(market.price, priceDigits)}
            </Text>
          </View>
          <View className="items-end">
            <Text
              className={`text-[16px] font-black ${
                market.change >= 0 ? 'text-[#28E978]' : 'text-[#FF5366]'
              }`}
            >
              {formatPercent(market.changePercent)}
            </Text>
            <Text className="mt-1 text-[12px] font-bold text-[#9A9A9A]">
              Spread {formatCurrency(spread, priceDigits)}
            </Text>
          </View>
        </View>

        <ChartIntervalTabs onChange={switchChartInterval} selectedInterval={selectedInterval} />

        <View className="mt-4 min-h-[286px] justify-center overflow-hidden rounded-[18px] bg-[#111827] px-2 py-4">
          {chartLoading ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator color="#A594F7" />
              <Text className="mt-3 text-[13px] font-bold text-[#9A9A9A]">Loading chart</Text>
            </View>
          ) : chartError ? (
            <View className="items-center justify-center px-4 py-12">
              <Text className="text-center text-[14px] font-bold text-[#FF8C99]">{chartError}</Text>
              <PressableScaleMotion
                className="mt-4 rounded-full bg-[#A594F7] px-5 py-2"
                onPress={() => setChartRetry((value) => value + 1)}
              >
                <Text className="text-[13px] font-black text-[#151515]">Retry</Text>
              </PressableScaleMotion>
            </View>
          ) : chartData.length === 0 ? (
            <View className="items-center justify-center py-16">
              <Text className="text-center text-[14px] font-bold text-[#9A9A9A]">
                No candle history available for this market.
              </Text>
            </View>
          ) : (
            <LineChart
              areaChart
              data={chartData}
              width={chartWidth}
              height={210}
              hideDataPoints
              spacing={Math.max(5, Math.min(13, chartWidth / Math.max(chartData.length - 1, 1)))}
              color="#A594F7"
              thickness={2}
              startFillColor="rgba(165,148,247,0.32)"
              endFillColor="rgba(165,148,247,0.03)"
              startOpacity={0.9}
              endOpacity={0.2}
              initialSpacing={0}
              endSpacing={8}
              noOfSections={4}
              maxValue={chartMaxValue}
              yAxisOffset={yAxisOffset}
              yAxisColor="rgba(148,163,184,0.35)"
              yAxisThickness={1}
              yAxisLabelWidth={54}
              rulesType="dotted"
              rulesColor="rgba(148,163,184,0.22)"
              yAxisTextStyle={{ color: '#9CA3AF', fontSize: 10 }}
              xAxisColor="rgba(148,163,184,0.35)"
              xAxisLabelTextStyle={{ color: '#9CA3AF', fontSize: 10 }}
              pointerConfig={{
                pointerStripHeight: 210,
                pointerStripColor: 'rgba(148,163,184,0.5)',
                pointerStripWidth: 1,
                pointerColor: '#A594F7',
                radius: 4,
                activatePointersOnLongPress: true,
                autoAdjustPointerLabelPosition: true,
                pointerLabelComponent: (items: ChartPoint[]) => (
                  <View className="items-center rounded-lg bg-[#A594F7] px-2 py-1">
                    <Text className="text-[10px] font-bold text-[#151515]">
                      {items[0]?.date || '--'}
                    </Text>
                    <Text className="text-[11px] font-black text-[#151515]">
                      {formatCurrency(items[0]?.value, priceDigits)}
                    </Text>
                  </View>
                ),
              }}
            />
          )}
        </View>
      </View>
    </Link.AppleZoomTarget>
  );
}
