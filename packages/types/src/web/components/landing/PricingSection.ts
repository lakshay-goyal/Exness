import type { Check } from 'lucide-react';

export type Market = 'majors' | 'alts';

export interface Tier {
  name: string;
  icon: typeof Check;
  blurb: string;
  deposit: string;
  depositNote: string;
  spread: Record<Market, string>;
  stats: [string, string][];
  features: string[];
  cta: string;
  popular?: boolean;
}
