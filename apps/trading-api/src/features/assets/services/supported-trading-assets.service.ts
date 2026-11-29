import { SUPPORTED_ASSETS } from '@repo/platform-config';

class SupportedTradingAssetsService {
  getSupportedAssets() {
    return SUPPORTED_ASSETS;
  }
}

export const supportedTradingAssetsService = new SupportedTradingAssetsService();
