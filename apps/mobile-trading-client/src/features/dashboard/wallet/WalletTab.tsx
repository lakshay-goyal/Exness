import {
  type AccountMetrics,
  type CryptoAsset,
  type SessionUser,
} from '@repo/trading-client-state';
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native';

import { LiveCryptoRow } from '../markets/LiveCryptoRow';
import { formatCurrency, formatPercent, formatSignedCurrency } from '../shared/format';
import { Header } from '../shared/Header';
import { InfoCard } from '../shared/InfoCard';
import { TabEaseItem } from '../shared/tab-animation';

export function WalletTab({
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
