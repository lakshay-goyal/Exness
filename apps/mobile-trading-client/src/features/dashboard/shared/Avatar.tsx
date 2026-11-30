import { type SessionUser } from '@repo/trading-client-state';
import { useMemo } from 'react';
import { Image, Text, View } from 'react-native';

export function Avatar({ user }: { user: SessionUser | null }) {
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
