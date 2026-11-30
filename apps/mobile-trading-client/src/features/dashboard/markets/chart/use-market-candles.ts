import type { ChartPoint } from '@repo/shared-contracts/mobile-trading-client/features/dashboard/markets/chart/chart-point';
import { useEffect, useState } from 'react';

import type { CandleInterval } from '@/features/trading/services/trading-api';
import { fetchCandles } from '@/features/trading/services/trading-api';

import { formatChartDate } from '../../shared/format';

export function useMarketCandles(marketSymbol: string, priceDigits: number) {
  const [selectedInterval, setSelectedInterval] = useState<CandleInterval>('1m');
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [chartRetry, setChartRetry] = useState(0);
  useEffect(() => {
    let isCancelled = false;

    async function loadChart() {
      setChartLoading(true);
      setChartError(null);

      try {
        const candles = await fetchCandles(marketSymbol, selectedInterval);
        const points = candles
          .map((candle) => {
            const value = Number(candle.close);
            if (!Number.isFinite(value)) return null;

            return {
              time: candle.time,
              value,
            };
          })
          .filter((point): point is { time: string; value: number } => point !== null);
        const labelEvery = Math.max(1, Math.floor(points.length / 4));
        const nextChartData = points.map((point, index) => {
          const date = formatChartDate(point.time, selectedInterval);
          const shouldShowLabel = index % labelEvery === 0 || index === points.length - 1;

          return {
            value: point.value,
            dataPointText: point.value.toFixed(priceDigits),
            date,
            ...(shouldShowLabel
              ? {
                  label: date,
                  labelTextStyle: {
                    color: '#858585',
                    fontSize: 10,
                    width: 58,
                  },
                }
              : {}),
          };
        });

        if (!isCancelled) {
          setChartData(nextChartData);
        }
      } catch (error) {
        if (!isCancelled) {
          setChartError(error instanceof Error ? error.message : 'Chart data is unavailable');
          setChartData([]);
        }
      } finally {
        if (!isCancelled) {
          setChartLoading(false);
        }
      }
    }

    void loadChart();

    return () => {
      isCancelled = true;
    };
  }, [chartRetry, marketSymbol, priceDigits, selectedInterval]);

  return {
    selectedInterval,
    setSelectedInterval,
    chartData,
    chartLoading,
    chartError,
    setChartRetry,
  };
}
