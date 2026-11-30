import { type AccountMetrics, type SessionUser } from '@repo/trading-client-state';
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native';

import { playSubtleTapHaptic } from '@/features/trading/services/trade-haptics';
import { PressableScaleMotion } from '@/shared/ui/PressMotion';

import { Avatar } from '../shared/Avatar';
import { formatCurrency, formatSignedCurrency } from '../shared/format';
import { TabEaseItem } from '../shared/tab-animation';

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="border-b border-[#383B39] py-4">
      <Text className="text-[13px] font-extrabold text-[#858585] uppercase">{label}</Text>
      <Text className="mt-2 text-[17px] font-black text-white">{value}</Text>
    </View>
  );
}

export function ProfileTab({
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
