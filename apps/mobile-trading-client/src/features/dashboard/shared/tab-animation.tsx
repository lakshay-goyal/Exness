import { useIsFocused } from 'expo-router';
import { cssInterop } from 'nativewind';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, UIManager } from 'react-native';
import { EaseView, type EaseViewProps } from 'react-native-ease';

const tabEnterInitial = { opacity: 0, translateY: 10 };

const tabEnterAnimate = { opacity: 1, translateY: 0 };

export const StyledAnimatedView = cssInterop(Animated.View, {
  className: 'style',
});

const hasNativeEaseView = () => {
  if (Platform.OS === 'web') {
    return true;
  }

  return Boolean(UIManager.getViewManagerConfig('EaseView'));
};

const TabFocusAnimationContext = createContext(0);

export function useFocusedTabAnimationKey() {
  const isFocused = useIsFocused();
  const wasFocused = useRef(isFocused);
  const [animationKey, setAnimationKey] = useState(() => (isFocused ? 1 : 0));

  useEffect(() => {
    if (isFocused && !wasFocused.current) {
      setAnimationKey((key) => key + 1);
    }

    wasFocused.current = isFocused;
  }, [isFocused]);

  return animationKey;
}

export function FocusedTabAnimationProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: number;
}) {
  return (
    <TabFocusAnimationContext.Provider value={value}>{children}</TabFocusAnimationContext.Provider>
  );
}

export function TabEaseItem({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const focusAnimationKey = useContext(TabFocusAnimationContext);
  const fallbackOpacity = useMemo(() => new Animated.Value(0), []);
  const fallbackTranslateY = useMemo(() => new Animated.Value(10), []);
  const transition = useMemo<EaseViewProps['transition']>(
    () => ({ type: 'timing', duration: 260, easing: 'easeIn', delay }),
    [delay],
  );

  useEffect(() => {
    if (hasNativeEaseView()) {
      return;
    }

    fallbackOpacity.setValue(0);
    fallbackTranslateY.setValue(10);

    const animation = Animated.parallel([
      Animated.timing(fallbackOpacity, {
        duration: 260,
        easing: Easing.in(Easing.ease),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(fallbackTranslateY, {
        duration: 260,
        easing: Easing.in(Easing.ease),
        toValue: 0,
        useNativeDriver: true,
      }),
    ]);
    const timeout = setTimeout(() => {
      animation.start();
    }, delay);

    return () => {
      clearTimeout(timeout);
      animation.stop();
    };
  }, [delay, fallbackOpacity, fallbackTranslateY, focusAnimationKey]);

  if (!hasNativeEaseView()) {
    return (
      <StyledAnimatedView
        className={className}
        style={{
          opacity: fallbackOpacity,
          transform: [{ translateY: fallbackTranslateY }],
        }}
      >
        {children}
      </StyledAnimatedView>
    );
  }

  return (
    <EaseView
      animate={tabEnterAnimate}
      className={className}
      initialAnimate={tabEnterInitial}
      key={`${focusAnimationKey}-${delay}`}
      transition={transition}
    >
      {children}
    </EaseView>
  );
}
