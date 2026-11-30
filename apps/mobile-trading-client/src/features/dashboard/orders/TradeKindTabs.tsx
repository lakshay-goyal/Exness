import type { TradeKind } from '@repo/shared-contracts/mobile-trading-client/features/dashboard/orders/trade-details';
import { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';

import { PressableScaleMotion } from '@/shared/ui/PressMotion';

import { TabEaseItem } from '../shared/tab-animation';

const tradeTabIndicatorPadding = 6;

export function TradeKindTabs({
  kind,
  onChange,
}: {
  kind: TradeKind;
  onChange: (kind: TradeKind) => void;
}) {
  const [tabsWidth, setTabsWidth] = useState(0);
  const indicatorProgress = useRef(new Animated.Value(kind === 'open' ? 0 : 1)).current;
  const indicatorWidth = Math.max((tabsWidth - tradeTabIndicatorPadding * 2) / 2, 0);
  const indicatorTranslateX = indicatorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, indicatorWidth],
  });
  const indicatorScaleX = indicatorProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.045, 1],
  });

  useEffect(() => {
    const animation = Animated.spring(indicatorProgress, {
      damping: 20,
      mass: 0.8,
      stiffness: 190,
      toValue: kind === 'open' ? 0 : 1,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [indicatorProgress, kind]);

  return (
    <TabEaseItem delay={50}>
      <View
        className="mt-7 h-[56px] flex-row overflow-hidden rounded-[18px] bg-[#292C2B] p-1.5"
        onLayout={(event) => setTabsWidth(event.nativeEvent.layout.width)}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            backgroundColor: '#A594F7',
            borderRadius: 14,
            bottom: tradeTabIndicatorPadding,
            left: tradeTabIndicatorPadding,
            opacity: indicatorWidth > 0 ? 1 : 0,
            position: 'absolute',
            top: tradeTabIndicatorPadding,
            transform: [{ translateX: indicatorTranslateX }, { scaleX: indicatorScaleX }],
            width: indicatorWidth,
          }}
        />
        {(['open', 'closed'] as const).map((tabKind) => {
          const isActive = kind === tabKind;

          return (
            <PressableScaleMotion
              key={tabKind}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              className="h-11 flex-1 items-center justify-center rounded-[14px]"
              onPress={() => onChange(tabKind)}
            >
              <Text
                className={`text-[15px] font-black ${
                  isActive ? 'text-[#151515]' : 'text-[#9A9A9A]'
                }`}
              >
                {tabKind === 'open' ? 'Open' : 'Closed'}
              </Text>
            </PressableScaleMotion>
          );
        })}
      </View>
    </TabEaseItem>
  );
}
