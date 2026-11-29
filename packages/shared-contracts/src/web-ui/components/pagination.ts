import type { ButtonProps } from '@repo/shared-contracts/web-ui/button';
import type * as React from 'react';

export type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<ButtonProps, 'size'> &
  React.ComponentProps<'a'>;
