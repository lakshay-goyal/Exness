export type BiometricKind = 'face' | 'fingerprint' | 'iris' | 'biometric';

export interface BiometricAvailability {
  isAvailable: boolean;
  kind: BiometricKind;
  title: string;
  subtitle: string;
  prompt: string;
}

export type LocalAuthenticationResult = { success: true } | { success: false; error?: string };

export interface LocalAuthenticationModule {
  hasHardwareAsync: () => Promise<boolean>;
  isEnrolledAsync: () => Promise<boolean>;
  supportedAuthenticationTypesAsync: () => Promise<number[]>;
  authenticateAsync: (options: {
    promptMessage?: string;
    promptSubtitle?: string;
    promptDescription?: string;
    cancelLabel?: string;
    fallbackLabel?: string;
    disableDeviceFallback?: boolean;
    biometricsSecurityLevel?: 'weak' | 'strong';
  }) => Promise<LocalAuthenticationResult>;
}
