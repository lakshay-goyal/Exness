import { Text, View } from 'react-native';

export function InfoCard({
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
    <View className="min-h-[70px] flex-1 rounded-[16px] bg-[#292C2B] px-4 py-4">
      <Text className="text-[12px] font-extrabold text-[#8D9290] uppercase">{label}</Text>
      <Text className={`mt-2 text-[17px] font-black ${valueClass}`}>{value}</Text>
    </View>
  );
}
