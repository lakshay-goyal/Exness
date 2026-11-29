import type { ReactNode } from 'react';

export interface Cell {
  key: string;
  tag: string;
  title: string;
  description: string;
  art: ReactNode;
  /** Grid placement classes. */
  span: string;
  /** Height of the illustration well below lg (lg uses flex-1). */
  artHeight?: string;
  conic?: boolean;
}
