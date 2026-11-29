import type { ButtonProps } from '@repo/shared-contracts/web-ui/button';
import type * as React from 'react';
import type { DayPicker } from 'react-day-picker';

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: ButtonProps['variant'];
};
