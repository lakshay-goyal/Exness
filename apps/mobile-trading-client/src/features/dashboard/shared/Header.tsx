import { type SessionUser } from '@repo/trading-client-state';
import { Text, View } from 'react-native';

import { Avatar } from './Avatar';

export function Header({ user }: { user: SessionUser | null }) {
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
