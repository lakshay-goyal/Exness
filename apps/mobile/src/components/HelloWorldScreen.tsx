import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';
import { Link, Stack, router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { cssInterop } from 'nativewind';
import { LineChart } from 'react-native-gifted-charts';
import { marketSymbolMapper } from '@repo/trading-core';
import {
  closeOrder,
  createOrder,
  estimateTicket,
  getOrderMargin,
  refreshAccount,
  selectMarket,
  selectAccountError,
  selectAccountMetrics,
  selectAssetForSymbol,
  selectAssetsMap,
  selectClosedCount,
  selectClosedError,
  selectClosedLoading,
  selectClosedOrders,
  selectClosingIds,
  selectCreatingSide,
  selectFreeMargin,
  selectLiveOpenOrders,
  selectMarketConnected,
  selectOpenError,
  selectOpenLoading,
  selectSessionUser,
  selectSortedAssets,
  selectTicket,
  ticketFieldChanged,
  findAssetForSymbol,
  type AccountMetrics,
  type CloseOrder,
  type CryptoAsset,
  type OpenOrder,
  type SessionUser,
  type TicketField,
  type TradeSelection,
} from '@repo/state';
import { useMarketFeed, useTradeSync } from '@repo/state/react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EaseView, type EaseViewProps } from 'react-native-ease';

import { PressableScaleMotion } from '@/components/PressMotion';
import { getKeyboardControllerPackage } from '@/lib/keyboard-controller';
import { useAppDispatch, useAppSelector } from '@/lib/store';
import {
  playSubtleTapHaptic,
  playTradeClosedHaptic,
  playTradePlacedHaptic,
} from '@/lib/trade-haptics';
import { CandleInterval, fetchCandles } from '@/lib/trading-api';
import { useAppActive } from '@/lib/use-app-active';

type IconName =
  | 'apps'
  | 'arrowDown'
  | 'arrowUp'
  | 'buy'
  | 'check'
  | 'clock'
  | 'compass'
  | 'expand'
  | 'home'
  | 'profile'
  | 'search'
  | 'swap';

/**
 * Account, quotes, trades and the order ticket live in the Redux store
 * (`@repo/state`); each screen selects only what it renders. This context only
 * carries the logout callback owned by the dashboard layout.
 */
type DashboardActions = {
  onLogout: () => void;
};

type ChartPoint = {
  value: number;
  dataPointText: string;
  date: string;
  label?: string;
  labelTextStyle?: {
    color: string;
    fontSize: number;
    width: number;
  };
};

type TradeKind = 'open' | 'closed';

type SelectedTradeDetails =
  | { status: 'open'; trade: OpenOrder; asset: CryptoAsset | null }
  | { status: 'closed'; trade: CloseOrder };

const candleIntervals: { label: string; value: CandleInterval }[] = [
  { label: '1m', value: '1m' },
  { label: '5m', value: '5m' },
  { label: '15m', value: '15m' },
  { label: '30m', value: '30m' },
  { label: '1h', value: '1h' },
  { label: '4h', value: '4h' },
  { label: '1d', value: '1d' },
];

const tradeKeyboardToolbarTheme = {
  light: {
    primary: '#151515',
    disabled: '#8F8F8F',
    background: '#F4F4F4',
    ripple: 'rgba(0,0,0,0.08)',
  },
  dark: {
    primary: '#FFFFFF',
    disabled: '#777D7A',
    background: '#1C1F1E',
    ripple: 'rgba(255,255,255,0.12)',
  },
};

const tabEnterInitial = { opacity: 0, translateY: 10 };
const tabEnterAnimate = { opacity: 1, translateY: 0 };
const tradeTabIndicatorPadding = 6;
const chartIntervalTabIndicatorPadding = 4;
const StyledAnimatedView = cssInterop(Animated.View, {
  className: 'style',
});
const requiredCryptoMarketCodes = ['BTC', 'ETH', 'SOL'] as const;

const hasNativeEaseView = () => {
  if (Platform.OS === 'web') {
    return true;
  }

  return Boolean(UIManager.getViewManagerConfig?.('EaseView'));
};

const getMarketCode = (symbol: string) => marketSymbolMapper.getMarketCode(symbol);

const getMarketName = (symbol: string) => marketSymbolMapper.getMarketName(symbol);

const formatCurrency = (value?: number | null, digits = 2) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
};

const getPriceDigits = (value: number) => {
  if (value >= 100) return 2;
  if (value >= 1) return 4;
  return 6;
};

const formatSignedCurrency = (value: number) => {
  const formatted = formatCurrency(Math.abs(value));
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
};

const formatPercent = (value: number) => {
  const formatted = Math.abs(value).toLocaleString('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });

  if (value > 0) return `+${formatted}%`;
  if (value < 0) return `-${formatted}%`;
  return '0.00%';
};

const formatDate = (value?: string) => {
  if (!value) return 'Unavailable';
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

const formatDateTime = (value?: string) => {
  if (!value) return 'Unavailable';
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

const formatChartDate = (value: string, interval: CandleInterval) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  if (interval === '1d') {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date);
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
};

const formatCloseReason = (value?: string | null) => {
  if (!value) return 'Manual';

  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

function Icon({
  color = '#A594F7',
  name,
  size = 28,
}: {
  color?: string;
  name: IconName;
  size?: number;
}) {
  const strokeProps = {
    fill: 'none',
    stroke: color,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: 2.4,
  };

  if (name === 'home') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Path d="M5 13L14 5L23 13V24H17V17H11V24H5V13Z" fill={color} />
      </Svg>
    );
  }

  if (name === 'apps') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Rect x="5" y="5" width="6" height="6" rx="1.2" {...strokeProps} />
        <Rect x="17" y="5" width="6" height="6" rx="1.2" {...strokeProps} />
        <Rect x="5" y="17" width="6" height="6" rx="1.2" {...strokeProps} />
        <Rect x="17" y="17" width="6" height="6" rx="1.2" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'swap') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Path d="M8 9H22L18 5" {...strokeProps} />
        <Path d="M20 19H6L10 23" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'clock') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle cx="14" cy="14" r="9" {...strokeProps} />
        <Path d="M14 8V14L18 17" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'compass') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle cx="14" cy="14" r="9" {...strokeProps} />
        <Path d="M18.5 9.5L15.8 16L9.5 18.5L12.2 12L18.5 9.5Z" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'profile') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle cx="14" cy="10" r="4" {...strokeProps} />
        <Path d="M6.5 23C7.6 18.7 10.1 17 14 17C17.9 17 20.4 18.7 21.5 23" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'expand') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Path d="M6 11V6H11" {...strokeProps} />
        <Path d="M22 11V6H17" {...strokeProps} />
        <Path d="M6 17V22H11" {...strokeProps} />
        <Path d="M22 17V22H17" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'search') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle cx="12.5" cy="12.5" r="7.5" {...strokeProps} />
        <Path d="M18 18L23 23" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'arrowUp') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Path d="M6 18L22 6" {...strokeProps} />
        <Path d="M10 6H22V18" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'arrowDown') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Path d="M22 10L6 22" {...strokeProps} />
        <Path d="M18 22H6V10" {...strokeProps} />
      </Svg>
    );
  }

  if (name === 'buy') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Path d="M14 4V24" {...strokeProps} />
        <Path
          d="M19 8.5C18 6.6 16.1 6 14 6C10.8 6 9 7.4 9 9.8C9 14.2 19.5 12.2 19.5 18C19.5 20.4 17.4 22 14 22C11.2 22 9.1 21.1 8 19.2"
          {...strokeProps}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M6 14L12 20L22 8" {...strokeProps} />
    </Svg>
  );
}

const DashboardActionsContext = createContext<DashboardActions | null>(null);
const TabFocusAnimationContext = createContext(0);

function useDashboardActions() {
  const context = useContext(DashboardActionsContext);

  if (!context) {
    throw new Error('Dashboard tab screens must be rendered inside DashboardTabsProvider.');
  }

  return context;
}

function useFocusedTabAnimationKey() {
  const isFocused = useIsFocused();
  const wasFocused = useRef(isFocused);
  const [animationKey, setAnimationKey] = useState(() => (isFocused ? 1 : 0));

  useEffect(() => {
    if (isFocused && !wasFocused.current) {
      setAnimationKey((key) => key + 1);
    }

    wasFocused.current = isFocused;
  }, [isFocused]);

  return animationKey;
}

function FocusedTabAnimationProvider({ children, value }: { children: ReactNode; value: number }) {
  return (
    <TabFocusAnimationContext.Provider value={value}>{children}</TabFocusAnimationContext.Provider>
  );
}

function DashboardTabFrame({
  children,
  includeTopSafeArea = true,
}: {
  children: ReactNode;
  includeTopSafeArea?: boolean;
}) {
  const { width } = useWindowDimensions();
  const safeAreaEdges = includeTopSafeArea
    ? (['top', 'left', 'right'] as const)
    : (['left', 'right'] as const);

  return (
    <View className="flex-1 bg-[#171918]">
      <StatusBar style="light" />
      <SafeAreaView className="flex-1" edges={safeAreaEdges}>
        <View
          className="flex-1"
          style={{
            maxWidth: Math.min(width, 520),
            width: '100%',
            alignSelf: 'center',
          }}
        >
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}

function TabEaseItem({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const focusAnimationKey = useContext(TabFocusAnimationContext);
  const fallbackOpacity = useMemo(() => new Animated.Value(0), []);
  const fallbackTranslateY = useMemo(() => new Animated.Value(10), []);
  const transition = useMemo<EaseViewProps['transition']>(
    () => ({ type: 'timing', duration: 260, easing: 'easeIn', delay }),
    [delay],
  );

  useEffect(() => {
    if (hasNativeEaseView()) {
      return;
    }

    fallbackOpacity.setValue(0);
    fallbackTranslateY.setValue(10);

    const animation = Animated.parallel([
      Animated.timing(fallbackOpacity, {
        duration: 260,
        easing: Easing.in(Easing.ease),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(fallbackTranslateY, {
        duration: 260,
        easing: Easing.in(Easing.ease),
        toValue: 0,
        useNativeDriver: true,
      }),
    ]);
    const timeout = setTimeout(() => {
      animation.start();
    }, delay);

    return () => {
      clearTimeout(timeout);
      animation.stop();
    };
  }, [delay, fallbackOpacity, fallbackTranslateY, focusAnimationKey]);

  if (!hasNativeEaseView()) {
    return (
      <StyledAnimatedView
        className={className}
        style={{
          opacity: fallbackOpacity,
          transform: [{ translateY: fallbackTranslateY }],
        }}
      >
        {children}
      </StyledAnimatedView>
    );
  }

  return (
    <EaseView
      animate={tabEnterAnimate}
      className={className}
      initialAnimate={tabEnterInitial}
      key={`${focusAnimationKey}-${delay}`}
      transition={transition}
    >
      {children}
    </EaseView>
  );
}

function Avatar({ user }: { user: SessionUser | null }) {
  const initials = useMemo(() => {
    const name = user?.name?.trim();
    if (!name) {
      return 'EX';
    }

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }, [user?.name]);

  if (user?.image) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        className="h-[36px] w-[36px] rounded-full bg-[#303231]"
        source={{ uri: user.image }}
      />
    );
  }

  return (
    <View className="h-[36px] w-[36px] items-center justify-center rounded-full bg-[#303231]">
      <Text className="text-[18px] font-black text-[#A594F7]">{initials}</Text>
    </View>
  );
}

function Header({ user }: { user: SessionUser | null }) {
  return (
    <View className="flex-row items-center justify-between px-6 pt-3">
      <View className="flex-row items-center justify-center gap-3">
        <Avatar user={user} />
        <View>
          <Text
            numberOfLines={1}
            className="max-w-[210px] text-center text-[15px] font-black text-[#8D9290]"
          >
            @{user?.name?.replace(/\s+/g, '').toLowerCase() || 'alexsmithmobbin'}
          </Text>
        </View>
      </View>
    </View>
  );
}

function ActionButton({ icon, label }: { icon: IconName; label: string }) {
  return (
    <PressableScaleMotion className="h-[76px] flex-1 items-center justify-center rounded-[18px] bg-[#2C2E2E]">
      <Icon color="#A594F7" name={icon} size={30} />
      <Text className="mt-1.5 text-[13px] font-black text-[#9B9B9B]">{label}</Text>
    </PressableScaleMotion>
  );
}

function MarketLogo({ symbol }: { symbol: string }) {
  const marketCode = getMarketCode(symbol);

  if (marketCode === 'ETH') {
    return (
      <View className="h-[58px] w-[58px] items-center justify-center rounded-full bg-[#F2F2F2]">
        <Svg width={35} height={35} viewBox="0 0 32 32">
          <Path d="M16 3L7 17L16 13L25 17L16 3Z" fill="#5A5A5A" />
          <Path d="M7 18.8L16 29L25 18.8L16 23L7 18.8Z" fill="#303030" />
          <Path d="M16 13L7 17L16 21.4L25 17L16 13Z" fill="#111111" />
        </Svg>
      </View>
    );
  }

  if (marketCode === 'BTC') {
    return (
      <View className="h-[58px] w-[58px] items-center justify-center rounded-full bg-[#F7931A]">
        <Text className="text-[31px] font-black text-white">B</Text>
      </View>
    );
  }

  if (marketCode === 'SOL') {
    return (
      <View className="h-[58px] w-[58px] items-center justify-center rounded-full bg-black">
        <View className="h-2 w-9 -skew-x-12 rounded-full bg-[#00FFA3]" />
        <View className="my-1.5 h-2 w-9 -skew-x-12 rounded-full bg-[#64D7FF]" />
        <View className="h-2 w-9 -skew-x-12 rounded-full bg-[#A855F7]" />
      </View>
    );
  }

  return (
    <View className="h-[58px] w-[58px] items-center justify-center rounded-full bg-[#343837]">
      <Text className="text-[22px] font-black text-white">{marketCode.charAt(0)}</Text>
    </View>
  );
}

function LiveCryptoRow({ market }: { market: CryptoAsset }) {
  const isUp = market.change >= 0;
  const priceDigits = getPriceDigits(market.price);
  const spread = Math.max(market.ask - market.bid, 0);
  const href = {
    pathname: '/crypto/[symbol]',
    params: { symbol: market.symbol },
  } as const;

  return (
    <Link asChild href={href}>
      <Link.AppleZoom>
        <Pressable
          accessibilityRole="button"
          className="rounded-[18px] bg-[#292C2B] px-4 py-4"
          collapsable={false}
        >
          <View className="flex-row items-center">
            <MarketLogo symbol={market.symbol} />
            <View className="ml-4 flex-1">
              <Text className="text-[18px] font-black text-white">
                {getMarketName(market.symbol)}
              </Text>
              <Text className="mt-1 text-[13px] font-bold text-[#9A9A9A]">{market.symbol}</Text>
            </View>
            <View className="items-end">
              <Text className="text-[18px] font-black text-white">
                {formatCurrency(market.price, priceDigits)}
              </Text>
              <Text
                className={`mt-1 text-[14px] font-black ${
                  isUp ? 'text-[#28E978]' : 'text-[#FF5366]'
                }`}
              >
                {`${formatSignedCurrency(market.change)} (${formatPercent(market.changePercent)})`}
              </Text>
            </View>
          </View>

          <View className="mt-4 flex-row gap-3">
            <View className="flex-1 rounded-[14px] bg-[#222524] px-3 py-3">
              <Text className="text-[11px] font-extrabold text-[#858585] uppercase">Bid</Text>
              <Text className="mt-1 text-[14px] font-black text-white">
                {formatCurrency(market.bid, priceDigits)}
              </Text>
            </View>
            <View className="flex-1 rounded-[14px] bg-[#222524] px-3 py-3">
              <Text className="text-[11px] font-extrabold text-[#858585] uppercase">Ask</Text>
              <Text className="mt-1 text-[14px] font-black text-white">
                {formatCurrency(market.ask, priceDigits)}
              </Text>
            </View>
            <View className="flex-1 rounded-[14px] bg-[#222524] px-3 py-3">
              <Text className="text-[11px] font-extrabold text-[#858585] uppercase">Spread</Text>
              <Text className="mt-1 text-[14px] font-black text-white">
                {formatCurrency(spread, priceDigits)}
              </Text>
            </View>
          </View>
        </Pressable>
      </Link.AppleZoom>
    </Link>
  );
}

function InfoCard({ label, tone, value }: { label: string; tone?: 'up' | 'down'; value: string }) {
  const valueClass =
    tone === 'up' ? 'text-[#28E978]' : tone === 'down' ? 'text-[#FF5366]' : 'text-white';

  return (
    <View className="min-h-[70px] flex-1 rounded-[16px] bg-[#292C2B] px-4 py-4">
      <Text className="text-[12px] font-extrabold text-[#8D9290] uppercase">{label}</Text>
      <Text className={`mt-2 text-[17px] font-black ${valueClass}`}>{value}</Text>
    </View>
  );
}

function ChartIntervalTabs({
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

function MarketTradeDetailsView({ market, onClose }: { market: CryptoAsset; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const [selectedInterval, setSelectedInterval] = useState<CandleInterval>('1m');
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [chartRetry, setChartRetry] = useState(0);
  const ticket = useAppSelector(selectTicket);
  const freeMargin = useAppSelector(selectFreeMargin);
  const reservedMargin = useAppSelector((state) => selectAccountMetrics(state).reservedMargin);
  const submitSide = useAppSelector(selectCreatingSide);

  const marketSymbol = market.symbol;
  const sheetWidth = Math.min(width, 520);
  const chartWidth = Math.max(sheetWidth - 92, 250);
  // Margin is the full notional the engine reserves (`orderCalculator.getMargin`).
  const estimate = estimateTicket(ticket, market, freeMargin);
  const leverageNumber = estimate.leverage;
  const leverageIsValid = leverageNumber !== null;
  const marginRequired = estimate.marginRequired;
  const estimatedFreeMargin = estimate.freeMarginAfter;
  const setField = useCallback(
    (field: TicketField, value: string) => dispatch(ticketFieldChanged({ field, value })),
    [dispatch],
  );
  const priceDigits = getPriceDigits(market.price);
  const spread = Math.max(market.ask - market.bid, 0);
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
    [selectedInterval],
  );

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

    loadChart();

    return () => {
      isCancelled = true;
    };
  }, [chartRetry, marketSymbol, selectedInterval]);

  const updateNumericValue = (
    value: string,
    fallback: number,
    delta: number,
    min: number,
    digits = 2,
  ) => {
    const parsed = Number.parseFloat(value);
    const next = Math.max(min, (Number.isFinite(parsed) ? parsed : fallback) + delta);
    return digits === 0 ? String(Math.round(next)) : next.toFixed(digits);
  };

  /** Validation, placing and the follow-up refresh all happen in the `createOrder` thunk. */
  const submitOrder = async (type: 'buy' | 'sell') => {
    try {
      await dispatch(createOrder({ side: type, symbol: market.symbol })).unwrap();
      void playTradePlacedHaptic();
      Alert.alert(
        'Order created',
        `${type === 'buy' ? 'Buy' : 'Sell'} order created successfully.`,
      );
      onClose();
    } catch (error) {
      // A non-string rejection means a submit is already in flight: nothing to report.
      if (typeof error === 'string') Alert.alert('Unable to create order', error);
    }
  };

  return (
    <DashboardTabFrame includeTopSafeArea={false}>
      <View className="flex-1">
        <TradeEntryScroll>
          <View className="px-5">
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

                <ChartIntervalTabs
                  onChange={switchChartInterval}
                  selectedInterval={selectedInterval}
                />

                <View className="mt-4 min-h-[286px] justify-center overflow-hidden rounded-[18px] bg-[#111827] px-2 py-4">
                  {chartLoading ? (
                    <View className="items-center justify-center py-16">
                      <ActivityIndicator color="#A594F7" />
                      <Text className="mt-3 text-[13px] font-bold text-[#9A9A9A]">
                        Loading chart
                      </Text>
                    </View>
                  ) : chartError ? (
                    <View className="items-center justify-center px-4 py-12">
                      <Text className="text-center text-[14px] font-bold text-[#FF8C99]">
                        {chartError}
                      </Text>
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
                      spacing={Math.max(
                        5,
                        Math.min(13, chartWidth / Math.max(chartData.length - 1, 1)),
                      )}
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

            <View className="mt-5 rounded-[22px] bg-[#292C2B] px-4 py-4">
              <Text className="text-[18px] font-black text-white">New trade</Text>

              <View className="mt-4 gap-3">
                <TradeInputRow label="Volume">
                  <StepperButton
                    disabled={submitSide !== null}
                    label="-"
                    onPress={() =>
                      setField('volume', updateNumericValue(ticket.volume, 0.01, -0.01, 0.01, 2))
                    }
                  />
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('volume', value)}
                    value={ticket.volume}
                  />
                  <StepperButton
                    disabled={submitSide !== null}
                    label="+"
                    onPress={() =>
                      setField('volume', updateNumericValue(ticket.volume, 0.01, 0.01, 0.01, 2))
                    }
                  />
                </TradeInputRow>

                <TradeInputRow label="Leverage">
                  <StepperButton
                    disabled={submitSide !== null}
                    label="-"
                    onPress={() =>
                      setField('leverage', updateNumericValue(ticket.leverage, 100, -1, 1, 0))
                    }
                  />
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="number-pad"
                    onChangeText={(value) => setField('leverage', value)}
                    value={ticket.leverage}
                  />
                  <StepperButton
                    disabled={submitSide !== null}
                    label="+"
                    onPress={() =>
                      setField('leverage', updateNumericValue(ticket.leverage, 100, 1, 1, 0))
                    }
                  />
                </TradeInputRow>

                <TradeInputRow label="Take Profit">
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('takeProfit', value)}
                    placeholder="Not set"
                    value={ticket.takeProfit}
                  />
                </TradeInputRow>

                <TradeInputRow label="Stop Loss">
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('stopLoss', value)}
                    placeholder="Not set"
                    value={ticket.stopLoss}
                  />
                </TradeInputRow>

                <TradeInputRow label="Slippage (%)">
                  <TradeTextInput
                    editable={submitSide === null}
                    keyboardType="decimal-pad"
                    onChangeText={(value) => setField('slippage', value)}
                    placeholder="0.5"
                    value={ticket.slippage}
                  />
                </TradeInputRow>
              </View>

              <View className="mt-4 rounded-[16px] bg-[#222524] px-4 py-4">
                <SummaryRow label="Margin Required" value={formatCurrency(marginRequired)} />
                <SummaryRow
                  label="Free Margin"
                  tone={(estimatedFreeMargin ?? 0) >= 0 ? 'up' : 'down'}
                  value={formatCurrency(estimatedFreeMargin)}
                />
                <SummaryRow label="Reserved Margin" value={formatCurrency(reservedMargin)} />
                <SummaryRow
                  label="Leverage"
                  value={leverageIsValid ? `${leverageNumber}x` : '--'}
                />
              </View>

              <View className="mt-4 flex-row gap-3">
                <PressableScaleMotion
                  accessibilityRole="button"
                  className="h-14 flex-1 items-center justify-center rounded-[18px] bg-[#EF233C]"
                  disabled={submitSide !== null}
                  onPress={() => submitOrder('sell')}
                >
                  <Text className="text-[16px] font-black text-white">
                    {submitSide === 'sell' ? 'Selling...' : 'Sell'}
                  </Text>
                  <Text className="mt-1 text-[11px] font-black text-white">
                    {formatCurrency(market.bid, priceDigits)}
                  </Text>
                </PressableScaleMotion>
                <PressableScaleMotion
                  accessibilityRole="button"
                  className="h-14 flex-1 items-center justify-center rounded-[18px] bg-[#009B72]"
                  disabled={submitSide !== null}
                  onPress={() => submitOrder('buy')}
                >
                  <Text className="text-[16px] font-black text-white">
                    {submitSide === 'buy' ? 'Buying...' : 'Buy'}
                  </Text>
                  <Text className="mt-1 text-[11px] font-black text-white">
                    {formatCurrency(market.ask, priceDigits)}
                  </Text>
                </PressableScaleMotion>
              </View>
            </View>
          </View>
        </TradeEntryScroll>
        <TradeKeyboardToolbar />
      </View>
    </DashboardTabFrame>
  );
}

function TradeEntryScroll({ children }: { children: ReactNode }) {
  const KeyboardAwareScrollView = getKeyboardControllerPackage()?.KeyboardAwareScrollView;
  const sharedProps = {
    contentContainerStyle: { paddingBottom: 88 },
    keyboardDismissMode: Platform.OS === 'ios' ? ('interactive' as const) : ('on-drag' as const),
    keyboardShouldPersistTaps: 'handled' as const,
    showsVerticalScrollIndicator: false,
    style: { marginTop: 20 },
  };

  if (!KeyboardAwareScrollView) {
    return <ScrollView {...sharedProps}>{children}</ScrollView>;
  }

  return (
    <KeyboardAwareScrollView
      {...sharedProps}
      bottomOffset={76}
      disableScrollOnKeyboardHide
      extraKeyboardSpace={10}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}

function TradeKeyboardToolbar() {
  const KeyboardToolbar = getKeyboardControllerPackage()?.KeyboardToolbar;

  if (!KeyboardToolbar) {
    return null;
  }

  return <KeyboardToolbar doneText="Done" theme={tradeKeyboardToolbarTheme} />;
}

function TradeInputRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <View>
      <Text className="mb-2 text-[12px] font-extrabold text-[#858585] uppercase">{label}</Text>
      <View className="flex-row items-center gap-2">{children}</View>
    </View>
  );
}

function TradeTextInput({
  editable,
  keyboardType,
  onChangeText,
  placeholder,
  value,
}: {
  editable: boolean;
  keyboardType: 'decimal-pad' | 'number-pad';
  onChangeText: (value: string) => void;
  placeholder?: string;
  value: string;
}) {
  return (
    <TextInput
      className="h-11 flex-1 rounded-[14px] bg-[#1C1F1E] px-4 text-center text-[15px] font-black text-white"
      editable={editable}
      keyboardType={keyboardType}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#777D7A"
      value={value}
    />
  );
}

function StepperButton({
  disabled,
  label,
  onPress,
}: {
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableScaleMotion
      accessibilityRole="button"
      className="h-11 w-11 items-center justify-center rounded-[14px] bg-[#1C1F1E]"
      disabled={disabled}
      onPress={onPress}
    >
      <Text className="text-[20px] font-black text-white">{label}</Text>
    </PressableScaleMotion>
  );
}

function SummaryRow({
  label,
  tone,
  value,
}: {
  label: string;
  tone?: 'up' | 'down';
  value: string;
}) {
  const valueClass =
    tone === 'up' ? 'text-[#28E978]' : tone === 'down' ? 'text-[#FF5366]' : 'text-white';

  return (
    <View className="flex-row items-center justify-between py-1.5">
      <Text className="text-[12px] font-bold text-[#9A9A9A]">{label}</Text>
      <Text className={`text-[13px] font-black ${valueClass}`}>{value}</Text>
    </View>
  );
}

function WalletTab({
  isRefreshing,
  markets,
  metrics,
  onRefresh,
  user,
}: {
  isRefreshing: boolean;
  markets: CryptoAsset[];
  metrics: AccountMetrics;
  onRefresh: () => void;
  user: SessionUser | null;
}) {
  const { balance: accountBalance, equity: accountEquity, reservedMargin } = metrics;
  const openPnl = metrics.floatingPnl;
  const closedPnl = metrics.realizedPnl;
  const accountStats = [
    { label: 'Available', value: formatCurrency(accountBalance) },
    { label: 'Reserved', value: formatCurrency(reservedMargin) },
    {
      label: 'Open P/L',
      value: formatSignedCurrency(openPnl),
      tone: openPnl >= 0 ? 'up' : 'down',
    },
    {
      label: 'Closed P/L',
      value: formatSignedCurrency(closedPnl),
      tone: closedPnl >= 0 ? 'up' : 'down',
    },
  ] as const;
  const openPct = accountBalance && accountBalance > 0 ? (openPnl / accountBalance) * 100 : 0;
  const liveCryptoMarkets = markets;

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="pb-28"
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View className="bg-[#173120] pb-6">
        <TabEaseItem>
          <Header user={user} />
        </TabEaseItem>
        <TabEaseItem className="items-center px-6 pt-8" delay={45}>
          <Text className="text-[48px] leading-[54px] font-black tracking-normal text-white">
            {formatCurrency(accountEquity)}
          </Text>
          <View className="mt-1 flex-row items-center gap-3">
            <Text
              className={`text-[18px] font-black ${
                openPnl >= 0 ? 'text-[#28E978]' : 'text-[#FF5366]'
              }`}
            >
              {formatSignedCurrency(openPnl)}
            </Text>
            <View className="rounded-lg bg-[#255F3C] px-3 py-1">
              <Text
                className={`text-[16px] font-black ${
                  openPnl >= 0 ? 'text-[#28E978]' : 'text-[#FF5366]'
                }`}
              >
                {formatPercent(openPct)}
              </Text>
            </View>
          </View>
        </TabEaseItem>

        <TabEaseItem className="flex-row flex-wrap gap-3 px-6 pt-12" delay={90}>
          {accountStats.map((stat) => (
            <View key={stat.label} className="w-[36%] flex-1 basis-[47%]">
              <InfoCard {...stat} />
            </View>
          ))}
        </TabEaseItem>
      </View>

      <TabEaseItem className="px-6 pt-6" delay={135}>
        <View className="mt-8 flex-row items-center justify-between">
          <Text className="text-[21px] font-black text-white">Live crypto values</Text>
        </View>

        <View className="mt-4 gap-4">
          {liveCryptoMarkets.length === 0 ? (
            <View className="min-h-[110px] items-center justify-center rounded-[18px] bg-[#292C2B] px-5 py-5">
              <ActivityIndicator color="#A594F7" />
              <Text className="mt-3 text-center text-[14px] font-bold text-[#9A9A9A]">
                Waiting for live crypto prices
              </Text>
            </View>
          ) : (
            liveCryptoMarkets.map((market) => <LiveCryptoRow key={market.symbol} market={market} />)
          )}
        </View>
      </TabEaseItem>
    </ScrollView>
  );
}

function TradeCard({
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

function ClosedTradeCard({ onPress, trade }: { onPress: () => void; trade: CloseOrder }) {
  const { pnl } = trade;
  const isPositive = pnl >= 0;
  const symbol = `${trade.symbol}/USD`;

  return (
    <PressableScaleMotion
      accessibilityRole="button"
      className="rounded-[22px] bg-[#292C2B] px-5 py-5"
      onPress={onPress}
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
}

function TradeMetric({
  alignRight,
  label,
  value,
}: {
  alignRight?: boolean;
  label: string;
  value: string;
}) {
  return (
    <View className={alignRight ? 'items-end' : undefined}>
      <Text className="text-[12px] font-extrabold text-[#858585] uppercase">{label}</Text>
      <Text className="mt-1 text-[16px] font-black text-white">{value}</Text>
    </View>
  );
}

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

function TradeDetailsModal({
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

function TradeKindTabs({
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

function TradesTab({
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
      onCloseTrade(orderId);
      setSelectedTrade(null);
    },
    [onCloseTrade],
  );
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
                    onClose={() => onCloseTrade(trade.id)}
                    onPress={() => setSelectedTrade({ status: 'open', id: trade.id })}
                    trade={trade}
                  />
                ))
              ) : (
                closedOrders.map((trade) => (
                  <ClosedTradeCard
                    key={trade.id}
                    onPress={() => setSelectedTrade({ status: 'closed', id: trade.id })}
                    trade={trade}
                  />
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

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="border-b border-[#383B39] py-4">
      <Text className="text-[13px] font-extrabold text-[#858585] uppercase">{label}</Text>
      <Text className="mt-2 text-[17px] font-black text-white">{value}</Text>
    </View>
  );
}

function ProfileTab({
  closedCount,
  errorMessage,
  isLoading,
  isRefreshing,
  metrics,
  onLogout,
  onRefresh,
  user,
}: {
  closedCount: number;
  errorMessage: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  metrics: AccountMetrics;
  onLogout: () => void;
  onRefresh: () => void;
  user: SessionUser | null;
}) {
  const { equity, reservedMargin, openCount } = metrics;
  const openPnl = metrics.floatingPnl;
  const closedPnl = metrics.realizedPnl;

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-6 pb-28 pt-5"
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <TabEaseItem>
        <Text className="text-[28px] font-black text-white">Profile</Text>
        <Text className="mt-2 text-[16px] font-bold text-[#9A9A9A]">
          Account identity, balance, and trades.
        </Text>
      </TabEaseItem>

      <TabEaseItem className="mt-8 items-center rounded-[24px] bg-[#292C2B] px-5 py-7" delay={55}>
        <Avatar user={user} />
        <Text className="mt-4 text-center text-[25px] font-black text-white">
          {user?.name || 'Authenticated user'}
        </Text>
        <Text className="mt-1 text-center text-[16px] font-bold text-[#A0A0A0]">
          {user?.email || 'Email unavailable'}
        </Text>
        <View className="mt-5 rounded-full bg-[#235638] px-4 py-2">
          <Text className="text-[13px] font-black text-[#28E978]">
            {user?.hasMobilePin ? 'Mobile PIN enabled' : 'Mobile PIN not set'}
          </Text>
        </View>
      </TabEaseItem>

      <TabEaseItem className="mt-5 rounded-[22px] bg-[#292C2B] px-5" delay={100}>
        <ProfileRow label="Email" value={user?.email || 'Unavailable'} />
        <ProfileRow label="Account Equity" value={formatCurrency(equity)} />
        <ProfileRow label="Available Balance" value={formatCurrency(metrics.balance)} />
        <ProfileRow label="Reserved Margin" value={formatCurrency(reservedMargin)} />
        <ProfileRow label="Open P/L" value={formatSignedCurrency(openPnl)} />
        <ProfileRow label="Closed P/L" value={formatSignedCurrency(closedPnl)} />
        <ProfileRow label="Open Trades" value={`${openCount}`} />
        <View className="py-4">
          <Text className="text-[13px] font-extrabold text-[#858585] uppercase">Closed Trades</Text>
          <Text className="mt-2 text-[17px] font-black text-white">{closedCount}</Text>
        </View>
      </TabEaseItem>

      {isLoading ? (
        <TabEaseItem
          className="mt-5 flex-row items-center justify-center gap-2 rounded-[18px] bg-[#292C2B] px-5 py-4"
          delay={145}
        >
          <ActivityIndicator color="#A594F7" />
          <Text className="text-[14px] font-bold text-[#9A9A9A]">Loading account data</Text>
        </TabEaseItem>
      ) : null}

      {errorMessage ? (
        <TabEaseItem className="mt-5 rounded-[18px] bg-[#3A2328] px-5 py-4" delay={145}>
          <Text className="text-[14px] font-bold text-[#FF8C99]">{errorMessage}</Text>
        </TabEaseItem>
      ) : null}

      <TabEaseItem delay={175}>
        <PressableScaleMotion
          accessibilityRole="button"
          className="mt-5 h-[52px] items-center justify-center rounded-[18px] border border-[#5A2D35] bg-[#392126]"
          onPress={() => {
            playSubtleTapHaptic();
            onLogout();
          }}
        >
          <Text className="text-[15px] font-black text-[#FF8C99]">Logout</Text>
        </PressableScaleMotion>
      </TabEaseItem>
    </ScrollView>
  );
}

/**
 * Runs the live feeds for the dashboard while the app is in the foreground:
 * the Binance quote stream and the trades + balance poll. All data lives in
 * the store; screens subscribe to the slices they render.
 */
export function DashboardTabsProvider({
  children,
  onLogout,
}: {
  children: ReactNode;
  onLogout: () => void;
}) {
  const appActive = useAppActive();
  useMarketFeed(appActive);
  useTradeSync({ paused: !appActive });

  const actions = useMemo<DashboardActions>(() => ({ onLogout }), [onLogout]);

  return (
    <DashboardActionsContext.Provider value={actions}>{children}</DashboardActionsContext.Provider>
  );
}

/** Pull-to-refresh: spinner only for the gesture, data via `refreshAccount`. */
function usePullToRefresh() {
  const dispatch = useAppDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await dispatch(refreshAccount());
    } finally {
      setIsRefreshing(false);
    }
  }, [dispatch]);
  return { isRefreshing, onRefresh };
}

function useCloseTrade() {
  const dispatch = useAppDispatch();
  return useCallback(
    async (orderId: string) => {
      try {
        await dispatch(closeOrder(orderId)).unwrap();
        void playTradeClosedHaptic();
      } catch (error) {
        // A non-string rejection means this order is already closing.
        if (typeof error === 'string') Alert.alert('Unable to close trade', error);
      }
    },
    [dispatch],
  );
}

export function CryptoDetailsScreen() {
  const params = useLocalSearchParams();
  const symbolParam = params.symbol;
  const symbol = useMemo(() => {
    const rawSymbol = Array.isArray(symbolParam) ? symbolParam[0] : symbolParam;
    return rawSymbol ? decodeURIComponent(String(rawSymbol)) : '';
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

export function WalletDashboardTabScreen() {
  const metrics = useAppSelector(selectAccountMetrics);
  const markets = useAppSelector(selectSortedAssets);
  const user = useAppSelector(selectSessionUser);
  const { isRefreshing, onRefresh } = usePullToRefresh();
  const animationKey = useFocusedTabAnimationKey();

  return (
    <FocusedTabAnimationProvider value={animationKey}>
      <DashboardTabFrame>
        <WalletTab
          isRefreshing={isRefreshing}
          markets={markets}
          metrics={metrics}
          onRefresh={onRefresh}
          user={user}
        />
      </DashboardTabFrame>
    </FocusedTabAnimationProvider>
  );
}

export function TradeDashboardTabScreen() {
  const openOrders = useAppSelector(selectLiveOpenOrders);
  const closedOrders = useAppSelector(selectClosedOrders);
  const assets = useAppSelector(selectAssetsMap);
  const closingIds = useAppSelector(selectClosingIds);
  const metrics = useAppSelector(selectAccountMetrics);
  const isLoading = useAppSelector(
    (state) => selectOpenLoading(state) || selectClosedLoading(state),
  );
  const openError = useAppSelector(selectOpenError);
  const closedError = useAppSelector(selectClosedError);
  const onCloseTrade = useCloseTrade();
  const { isRefreshing, onRefresh } = usePullToRefresh();
  const animationKey = useFocusedTabAnimationKey();

  return (
    <FocusedTabAnimationProvider value={animationKey}>
      <DashboardTabFrame>
        <TradesTab
          assets={assets}
          closedOrders={closedOrders}
          closingIds={closingIds}
          closedError={closedError}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          metrics={metrics}
          onCloseTrade={onCloseTrade}
          onRefresh={onRefresh}
          openError={openError}
          openOrders={openOrders}
        />
      </DashboardTabFrame>
    </FocusedTabAnimationProvider>
  );
}

export function ProfileDashboardTabScreen() {
  const { onLogout } = useDashboardActions();
  const metrics = useAppSelector(selectAccountMetrics);
  const closedCount = useAppSelector(selectClosedCount);
  const user = useAppSelector(selectSessionUser);
  const isLoading = useAppSelector(selectOpenLoading);
  const errorMessage = useAppSelector(selectAccountError);
  const { isRefreshing, onRefresh } = usePullToRefresh();
  const animationKey = useFocusedTabAnimationKey();

  return (
    <FocusedTabAnimationProvider value={animationKey}>
      <DashboardTabFrame>
        <ProfileTab
          closedCount={closedCount}
          errorMessage={errorMessage}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          metrics={metrics}
          onLogout={onLogout}
          onRefresh={onRefresh}
          user={user}
        />
      </DashboardTabFrame>
    </FocusedTabAnimationProvider>
  );
}
