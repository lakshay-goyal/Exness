import type { PressableScale } from 'pressto';
import type { ComponentProps } from 'react';

export type PressableScaleMotionProps = ComponentProps<typeof PressableScale> & {
  readonly className?: string;
} & {
  disabled?: boolean;
};
