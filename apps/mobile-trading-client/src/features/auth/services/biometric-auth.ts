import type {
  BiometricAvailability,
  LocalAuthenticationModule,
} from '@repo/shared-contracts/mobile-trading-client/features/auth/services/biometric-auth';
import { STORAGE_KEYS } from '@repo/utils/constants';

import { logAuthEvent } from './auth-logger';
import { setStoredAuthItem } from './auth-storage';

declare const require: (moduleName: string) => unknown;

const BIOMETRIC_ENABLED_KEY = STORAGE_KEYS.BIOMETRIC_ENABLED;

const AuthenticationType = {
  FINGERPRINT: 1,
  FACIAL_RECOGNITION: 2,
  IRIS: 3,
} as const;

let localAuthentication: LocalAuthenticationModule | null | undefined;
let didLogMissingModule = false;

function getLocalAuthentication() {
  if (localAuthentication !== undefined) {
    return localAuthentication;
  }

  try {
    localAuthentication = require('expo-local-authentication') as LocalAuthenticationModule;
  } catch (err) {
    localAuthentication = null;

    if (!didLogMissingModule) {
      logAuthEvent(
        'local_authentication_module_unavailable',
        {
          error: err instanceof Error ? err.message : String(err),
        },
        'warn',
      );
      didLogMissingModule = true;
    }
  }

  return localAuthentication;
}

function getBiometricCopy(types: number[]): Omit<BiometricAvailability, 'isAvailable'> {
  if (types.includes(AuthenticationType.FACIAL_RECOGNITION)) {
    return {
      kind: 'face',
      title: 'Face ID',
      subtitle: 'Use Face ID Authentication',
      prompt: 'Allow Face ID to protect your wallet',
    };
  }

  if (types.includes(AuthenticationType.FINGERPRINT)) {
    return {
      kind: 'fingerprint',
      title: 'Fingerprint',
      subtitle: 'Use Fingerprint Authentication',
      prompt: 'Allow fingerprint to protect your wallet',
    };
  }

  if (types.includes(AuthenticationType.IRIS)) {
    return {
      kind: 'iris',
      title: 'Iris unlock',
      subtitle: 'Use Iris Authentication',
      prompt: 'Allow iris unlock to protect your wallet',
    };
  }

  return {
    kind: 'biometric',
    title: 'Biometrics',
    subtitle: 'Use Biometric Authentication',
    prompt: 'Allow biometrics to protect your wallet',
  };
}

export async function getBiometricAvailability(): Promise<BiometricAvailability> {
  const LocalAuthentication = getLocalAuthentication();

  if (!LocalAuthentication) {
    return {
      isAvailable: false,
      kind: 'biometric',
      title: 'Biometrics',
      subtitle: 'Use Biometric Authentication',
      prompt: 'Allow biometrics to protect your wallet',
    };
  }

  try {
    const [hasHardware, isEnrolled, supportedTypes] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    const copy = getBiometricCopy(supportedTypes);
    const isAvailable = hasHardware && isEnrolled && supportedTypes.length > 0;

    logAuthEvent('biometric_availability_checked', {
      hasHardware,
      isEnrolled,
      supportedTypes: supportedTypes.join(','),
      kind: copy.kind,
      isAvailable,
    });

    return {
      isAvailable,
      ...copy,
    };
  } catch (err) {
    logAuthEvent(
      'biometric_availability_check_failed',
      {
        error: err instanceof Error ? err.message : String(err),
      },
      'warn',
    );

    return {
      isAvailable: false,
      kind: 'biometric',
      title: 'Biometrics',
      subtitle: 'Use Biometric Authentication',
      prompt: 'Allow biometrics to protect your wallet',
    };
  }
}

export async function enableBiometricAuthentication(availability: BiometricAvailability) {
  const LocalAuthentication = getLocalAuthentication();

  if (!LocalAuthentication) {
    return {
      success: false,
      error: 'not_available',
    } as const;
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: availability.prompt,
    promptSubtitle: 'Confirm it is you',
    promptDescription: 'This lets Exness unlock your wallet faster next time.',
    cancelLabel: 'Not now',
    fallbackLabel: '',
    disableDeviceFallback: true,
    biometricsSecurityLevel: 'weak',
  });

  logAuthEvent('biometric_authentication_finished', {
    success: result.success,
    kind: availability.kind,
    error: result.success ? undefined : result.error,
  });

  if (result.success) {
    await setStoredAuthItem(BIOMETRIC_ENABLED_KEY, availability.kind);
  }

  return result;
}

export type { BiometricAvailability } from '@repo/shared-contracts/mobile-trading-client/features/auth/services/biometric-auth';
