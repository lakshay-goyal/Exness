import type { ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';

import { getKeyboardControllerPackage } from '@/shared/platform/keyboard-controller';
import { PressableScaleMotion } from '@/shared/ui/PressMotion';

const tradeKeyboardToolbarTheme = {
  light: {
    primary: '#151515',
    disabled: '#8F8F8F',
    background: '#F4F4F4',
    ripple: 'rgba(0,0,0,0.08)',
  },
  dark: {
    primary: '#FFFFFF',
    disabled: '#777D7A',
    background: '#1C1F1E',
    ripple: 'rgba(255,255,255,0.12)',
  },
};

export function TradeKeyboardToolbar() {
  const KeyboardToolbar = getKeyboardControllerPackage()?.KeyboardToolbar;

  if (!KeyboardToolbar) {
    return null;
  }

  return (
    <KeyboardToolbar theme={tradeKeyboardToolbarTheme}>
      <KeyboardToolbar.Prev />
      <KeyboardToolbar.Next />
      <KeyboardToolbar.Content />
      <KeyboardToolbar.Done text="Done" />
    </KeyboardToolbar>
  );
}

export function TradeInputRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <View>
      <Text className="mb-2 text-[12px] font-extrabold text-[#858585] uppercase">{label}</Text>
      <View className="flex-row items-center gap-2">{children}</View>
    </View>
  );
}

export function TradeTextInput({
  editable,
  keyboardType,
  onChangeText,
  placeholder,
  value,
}: {
  editable: boolean;
  keyboardType: 'decimal-pad' | 'number-pad';
  onChangeText: (value: string) => void;
  placeholder?: string;
  value: string;
}) {
  return (
    <TextInput
      className="h-11 flex-1 rounded-[14px] bg-[#1C1F1E] px-4 text-center text-[15px] font-black text-white"
      editable={editable}
      keyboardType={keyboardType}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#777D7A"
      value={value}
    />
  );
}

export function StepperButton({
  disabled,
  label,
  onPress,
}: {
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <PressableScaleMotion
      accessibilityRole="button"
      className="h-11 w-11 items-center justify-center rounded-[14px] bg-[#1C1F1E]"
      disabled={disabled}
      onPress={onPress}
    >
      <Text className="text-[20px] font-black text-white">{label}</Text>
    </PressableScaleMotion>
  );
}

export function SummaryRow({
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
    <View className="flex-row items-center justify-between py-1.5">
      <Text className="text-[12px] font-bold text-[#9A9A9A]">{label}</Text>
      <Text className={`text-[13px] font-black ${valueClass}`}>{value}</Text>
    </View>
  );
}
