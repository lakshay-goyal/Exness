import type { ReactNode } from 'react';

export interface Offering {
  title: string;
  description: string;
  art: ReactNode;
  /** Hairline dividers: stacked on mobile, 2×2 on md, a single row on lg. */
  border: string;
}
