import { selectIsAuthenticated, sessionEnded, sessionStarted } from '@repo/trading-client-state';
import { Redirect, router, Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import {
  logoutMobileSession,
  restoreMobileSession,
} from '@/features/auth/services/mobile-auth-api';
import { DashboardTabsProvider } from '@/features/dashboard/context/dashboard-actions';
import { useAppDispatch, useAppSelector } from '@/store/store';

export default function DashboardLayout() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  // Restore on every entry: the stored session may have changed (login, logout, refresh).
  const [isSessionReady, setIsSessionReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    restoreMobileSession()
      .then((session) => {
        if (!isMounted) return;
        if (session) {
          dispatch(
            sessionStarted({ token: session.accessToken ?? session.token, user: session.user }),
          );
        } else {
          dispatch(sessionEnded());
        }
      })
      .catch(() => {
        if (isMounted) dispatch(sessionEnded());
      })
      .finally(() => {
        if (isMounted) setIsSessionReady(true);
      });

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const logout = useCallback(async () => {
    await logoutMobileSession();
    dispatch(sessionEnded());
    router.replace('/');
  }, [dispatch]);

  if (!isSessionReady) {
    return (
      <View className="flex-1 items-center justify-center bg-[#171918]">
        <ActivityIndicator color="#A594F7" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/" />;
  }

  return (
    <DashboardTabsProvider
      onLogout={() => {
        void logout().catch((error: unknown) => console.warn('Logout failed', error));
      }}
    >
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="crypto/[symbol]"
          options={{
            animationMatchesGesture: true,
            fullScreenGestureEnabled: true,
            gestureEnabled: true,
            headerBackButtonDisplayMode: 'minimal',
            headerBackTitle: 'Wallet',
            headerBlurEffect: 'systemChromeMaterialDark',
            headerLargeTitle: false,
            headerShadowVisible: false,
            headerShown: true,
            headerStyle: { backgroundColor: '#171918' },
            headerTintColor: '#A594F7',
            headerTitleStyle: {
              color: '#FFFFFF',
              fontSize: 17,
              fontWeight: '800',
            },
            title: 'Market',
          }}
        />
      </Stack>
    </DashboardTabsProvider>
  );
}
