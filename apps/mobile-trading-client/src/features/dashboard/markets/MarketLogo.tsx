import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { getMarketCode } from '../shared/format';

export function MarketLogo({ symbol }: { symbol: string }) {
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
