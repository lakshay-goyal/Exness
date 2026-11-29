export interface ClosedOrderRecord {
  orderId: string;
  userId: string;
  symbol: 'btc' | 'sol' | 'eth';
  type: 'buy' | 'sell';
  quantity: number;
  leverage: number;
  openPrice: number;
  closePrice: number;
  openTime: number;
  closeTime: number;
  profitLoss: number;
  takeProfit: number | null;
  stopLoss: number | null;
  stippage: number | null;
  closeReason: string;
}
