// ============================================
// Candle Intervals
// ============================================
// Must match the intervals the candles service can serve (Binance kline mapping).
export const CANDLE_INTERVALS = ['1m', '5m', '15m', '30m', '1h', '4h', '1d'] as const;

// ============================================
// Supported Assets
// ============================================
export const SUPPORTED_ASSETS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    imageUrl:
      'https://img.freepik.com/free-vector/cryptocurrency-bitcoin-golden-coin-background_1017-31505.jpg',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    imageUrl:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJDn0ojTITvcdAzMsfBMJaZC4STaDHzduleQ&s',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    imageUrl: 'https://s2.coinmarketcap.com/static/img/coins/200x200/5426.png',
  },
] as const;
