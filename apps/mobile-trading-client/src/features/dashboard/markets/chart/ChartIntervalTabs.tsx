import { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';

import type { CandleInterval } from '@/features/trading/services/trading-api';
import { PressableScaleMotion } from '@/shared/ui/PressMotion';

const candleIntervals: { label: string; value: CandleInterval }[] = [
  { label: '1m', value: '1m' },
  { label: '5m', value: '5m' },
  { label: '15m', value: '15m' },
  { label: '30m', value: '30m' },
  { label: '1h', value: '1h' },
  { label: '4h', value: '4h' },
  { label: '1d', value: '1d' },
];

const chartIntervalTabIndicatorPadding = 4;

export function ChartIntervalTabs({
  selectedInterval,
  onChange,
}: {
  selectedInterval: CandleInterval;
  onChange: (interval: CandleInterval) => void;
}) {
  const [tabsWidth, setTabsWidth] = useState(0);
  const selectedIndex = Math.max(
    candleIntervals.findIndex((interval) => interval.value === selectedInterval),
    0,
  );
  const maxIndex = candleIntervals.length - 1;
  const indicatorProgress = useRef(new Animated.Value(selectedIndex)).current;
  const indicatorWidth = Math.max(
    (tabsWidth - chartIntervalTabIndicatorPadding * 2) / candleIntervals.length,
    0,
  );
  const indicatorTranslateX = indicatorProgress.interpolate({
    inputRange: [0, maxIndex],
    outputRange: [0, indicatorWidth * maxIndex],
  });
  const indicatorScaleX = indicatorProgress.interpolate({
    inputRange: [0, maxIndex / 2, maxIndex],
    outputRange: [1, 1.045, 1],
  });

  useEffect(() => {
    const animation = Animated.spring(indicatorProgress, {
      damping: 20,
      mass: 0.8,
      stiffness: 190,
      toValue: selectedIndex,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [indicatorProgress, selectedIndex]);

  return (
    <View
      className="mt-4 h-[44px] flex-row overflow-hidden rounded-[14px] bg-[#222524] p-1"
      onLayout={(event) => setTabsWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          backgroundColor: '#A594F7',
          borderRadius: 11,
          bottom: chartIntervalTabIndicatorPadding,
          left: chartIntervalTabIndicatorPadding,
          opacity: indicatorWidth > 0 ? 1 : 0,
          position: 'absolute',
          top: chartIntervalTabIndicatorPadding,
          transform: [{ translateX: indicatorTranslateX }, { scaleX: indicatorScaleX }],
          width: indicatorWidth,
        }}
      />
      {candleIntervals.map((interval) => {
        const isActive = selectedInterval === interval.value;

        return (
          <PressableScaleMotion
            key={interval.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            className="h-9 flex-1 items-center justify-center rounded-[11px]"
            onPress={() => onChange(interval.value)}
          >
            <Text
              className={`text-[12px] font-black ${isActive ? 'text-[#151515]' : 'text-[#9A9A9A]'}`}
            >
              {interval.label}
            </Text>
          </PressableScaleMotion>
        );
      })}
    </View>
  );
}
