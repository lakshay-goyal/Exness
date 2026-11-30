import { type CryptoAsset } from '@repo/trading-client-state';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import {
  formatCurrency,
  formatPercent,
  formatSignedCurrency,
  getMarketName,
  getPriceDigits,
} from '../shared/format';
import { MarketLogo } from './MarketLogo';

export function LiveCryptoRow({ market }: { market: CryptoAsset }) {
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
