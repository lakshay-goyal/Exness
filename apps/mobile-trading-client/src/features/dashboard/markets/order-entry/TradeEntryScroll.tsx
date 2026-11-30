import type { ReactNode } from 'react';
import { Platform, ScrollView } from 'react-native';

import { getKeyboardControllerPackage } from '@/shared/platform/keyboard-controller';

export function TradeEntryScroll({ children }: { children: ReactNode }) {
  const KeyboardAwareScrollView = getKeyboardControllerPackage()?.KeyboardAwareScrollView;
  const sharedProps = {
    contentContainerStyle: { paddingBottom: 88 },
    keyboardDismissMode: Platform.OS === 'ios' ? ('interactive' as const) : ('on-drag' as const),
    keyboardShouldPersistTaps: 'handled' as const,
    showsVerticalScrollIndicator: false,
    style: { marginTop: 20 },
  };

  if (!KeyboardAwareScrollView) {
    return <ScrollView {...sharedProps}>{children}</ScrollView>;
  }

  return (
    <KeyboardAwareScrollView
      {...sharedProps}
      bottomOffset={76}
      disableScrollOnKeyboardHide
      extraKeyboardSpace={10}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}
