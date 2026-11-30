import type { CryptoAsset } from '@repo/shared-contracts/trading-client-state/shared/models/trading-view-models';

export interface OrderTicketProps {
  asset: CryptoAsset | null;
  orderVolume: string;
  onOrderVolumeChange: (value: string) => void;
  orderVolumeNumber: number;
  leverage: string;
  onLeverageChange: (value: string) => void;
  leverageNumber: number;
  leverageIsValid: boolean;
  takeProfit: string;
  onTakeProfitChange: (value: string) => void;
  stopLoss: string;
  onStopLossChange: (value: string) => void;
  slippage: string;
  onSlippageChange: (value: string) => void;
  marginRequired: number | null;
  estimatedFreeMargin: number | null;
  loading: boolean;
  onSubmit: (type: 'buy' | 'sell') => void;
}
