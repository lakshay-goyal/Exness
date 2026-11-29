export interface PairSeed {
  sym: string;
  name: string;
  price: number;
  chg: number;
  volume: string;
  decimals: number;
  color: string;
  glyph: string;
}

export interface Row extends PairSeed {
  open: number;
  live: number;
  series: number[];
  tick: number;
  dir: 'up' | 'down' | null;
}

export interface Pt {
  x: number;
  y: number;
}

export type Filter = 'all' | 'gainers' | 'losers';
