import { Text, View } from 'react-native';

export function TradeMetric({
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
