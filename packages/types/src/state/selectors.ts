export interface AccountMetrics {
  balance: number | null;
  equity: number | null;
  floatingPnl: number;
  reservedMargin: number;
  freeMargin: number | null;
  marginLevel: number | null;
  realizedPnl: number;
  openCount: number;
}
