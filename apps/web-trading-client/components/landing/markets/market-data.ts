'use client';

import type {
  PairSeed,
  Row,
} from '@repo/shared-contracts/web-trading-client/components/landing/MarketsSection';

const PAIRS: ReadonlyArray<PairSeed> = [
  {
    sym: 'BTC',
    name: 'Bitcoin',
    price: 97412.8,
    chg: 2.41,
    volume: '$38.2B',
    decimals: 2,
    color: '#f7931a',
    glyph: '₿',
  },
  {
    sym: 'ETH',
    name: 'Ethereum',
    price: 3642.15,
    chg: 1.86,
    volume: '$19.7B',
    decimals: 2,
    color: '#8c9eff',
    glyph: 'Ξ',
  },
  {
    sym: 'SOL',
    name: 'Solana',
    price: 241.07,
    chg: 5.12,
    volume: '$6.4B',
    decimals: 2,
    color: '#b18cff',
    glyph: 'S',
  },
  {
    sym: 'BNB',
    name: 'BNB',
    price: 658.3,
    chg: -0.74,
    volume: '$2.1B',
    decimals: 2,
    color: '#f3ba2f',
    glyph: 'B',
  },
  {
    sym: 'XRP',
    name: 'XRP',
    price: 1.4382,
    chg: -2.35,
    volume: '$4.8B',
    decimals: 4,
    color: '#d4d4d8',
    glyph: 'X',
  },
  {
    sym: 'DOGE',
    name: 'Dogecoin',
    price: 0.41236,
    chg: 3.08,
    volume: '$3.3B',
    decimals: 5,
    color: '#d8b84a',
    glyph: 'Ð',
  },
  {
    sym: 'ADA',
    name: 'Cardano',
    price: 1.0472,
    chg: -1.42,
    volume: '$1.2B',
    decimals: 4,
    color: '#5b8cff',
    glyph: '₳',
  },
  {
    sym: 'AVAX',
    name: 'Avalanche',
    price: 48.91,
    chg: 0.96,
    volume: '$0.9B',
    decimals: 2,
    color: '#f05454',
    glyph: 'A',
  },
];

const POINTS = 32;

/** Small deterministic PRNG so SSR and first client render match. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedSeries(p: PairSeed, seed: number): number[] {
  const rand = mulberry32(seed * 9973 + 17);
  const open = p.price / (1 + p.chg / 100);
  const out: number[] = [];
  let walk = 0;
  for (let i = 0; i < POINTS; i++) {
    const f = i / (POINTS - 1);
    walk += (rand() - 0.5) * 0.6;
    const taper = Math.sin(Math.PI * f);
    out.push(open + (p.price - open) * f + walk * taper * p.price * 0.0045);
  }
  return out;
}

export function initialRows(): Row[] {
  return PAIRS.map((p, i) => ({
    ...p,
    open: p.price / (1 + p.chg / 100),
    live: p.price,
    series: seedSeries(p, i + 1),
    tick: 0,
    dir: null,
  }));
}

export function fmtPrice(v: number, d: number): string {
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
