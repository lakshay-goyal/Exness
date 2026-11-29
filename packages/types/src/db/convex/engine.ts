export interface EngineStateUser {
  userId: string;
  userEmail: string;
  balance: number;
}

export interface EngineStatePosition {
  orderId: string;
  userId: string;
  symbol: 'btc' | 'sol' | 'eth';
  type: 'buy' | 'sell';
  quantity: number;
  leverage: number;
  openPrice: number;
  openTime: number;
  takeProfit?: number;
  stopLoss?: number;
  stippage?: number;
}
