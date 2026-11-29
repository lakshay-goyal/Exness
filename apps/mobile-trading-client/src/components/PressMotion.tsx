import type { PressableScaleMotionProps } from '@repo/shared-contracts/mobile-trading-client/components/PressMotion';
import { cssInterop } from 'nativewind';
import { PressableScale } from 'pressto';

const StyledPressableScale = cssInterop(PressableScale, {
  className: 'style',
});

export function PressableScaleMotion({ disabled, enabled, ...props }: PressableScaleMotionProps) {
  return <StyledPressableScale enabled={enabled ?? !disabled} {...props} />;
}
