export interface TicketState {
  volume: string;
  leverage: string;
  takeProfit: string;
  stopLoss: string;
  slippage: string;
}

export type TicketField = keyof TicketState;
