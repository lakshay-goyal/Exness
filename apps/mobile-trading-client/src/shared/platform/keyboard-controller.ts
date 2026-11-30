import type { KeyboardControllerPackage } from '@repo/shared-contracts/mobile-trading-client/shared/platform/keyboard-controller';
import { isProduction } from '@repo/utils/env/runtime';
import { Platform, TurboModuleRegistry } from 'react-native';

declare const require: (moduleName: string) => KeyboardControllerPackage;

let cachedKeyboardController: KeyboardControllerPackage | null | undefined;
let didWarnKeyboardControllerUnavailable = false;

export function getKeyboardControllerPackage() {
  if (cachedKeyboardController !== undefined) {
    return cachedKeyboardController;
  }

  const isNativeModuleAvailable =
    Platform.OS === 'web' || Boolean(TurboModuleRegistry.get('KeyboardController'));

  if (!isNativeModuleAvailable) {
    cachedKeyboardController = null;

    if (!isProduction() && !didWarnKeyboardControllerUnavailable) {
      didWarnKeyboardControllerUnavailable = true;
      console.warn(
        'Keyboard controller native module is not available in this app binary. Rebuild the native app after installing react-native-keyboard-controller.',
      );
    }

    return cachedKeyboardController;
  }

  try {
    cachedKeyboardController = require('react-native-keyboard-controller');
  } catch (error) {
    cachedKeyboardController = null;

    if (!isProduction() && !didWarnKeyboardControllerUnavailable) {
      didWarnKeyboardControllerUnavailable = true;
      console.warn('Unable to load keyboard controller.', error);
    }
  }

  return cachedKeyboardController;
}
