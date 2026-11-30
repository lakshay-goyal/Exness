import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function DashboardTabFrame({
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
