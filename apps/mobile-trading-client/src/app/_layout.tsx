import 'react-native-ease/nativewind';
import '../global.css';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { PressablesConfig } from 'pressto';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { getKeyboardControllerPackage } from '@/shared/platform/keyboard-controller';
import { makeStore } from '@/store/store';

SplashScreen.preventAutoHideAsync().catch((error: unknown) => console.warn(error));
SplashScreen.setOptions({
  duration: 700,
  fade: true,
});

export default function RootLayout() {
  // One store for the app's lifetime (session, quotes, trades, ticket).
  const [store] = useState(makeStore);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync('#ffffff').catch((error: unknown) => console.warn(error));
    SplashScreen.hideAsync().catch((error: unknown) => console.warn(error));
  }, []);

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PressablesConfig
          animationConfig={{ damping: 24, mass: 0.7, stiffness: 320 }}
          animationType="spring"
          config={{ activeOpacity: 0.86, minScale: 0.975 }}
          defaultProps={{ rippleColor: 'transparent' }}
        >
          <SafeAreaProvider>
            <KeyboardControllerProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </KeyboardControllerProvider>
          </SafeAreaProvider>
        </PressablesConfig>
      </GestureHandlerRootView>
    </Provider>
  );
}

function KeyboardControllerProvider({ children }: { children: ReactNode }) {
  const KeyboardProvider = getKeyboardControllerPackage()?.KeyboardProvider;

  if (!KeyboardProvider) {
    return <>{children}</>;
  }

  return <KeyboardProvider>{children}</KeyboardProvider>;
}
