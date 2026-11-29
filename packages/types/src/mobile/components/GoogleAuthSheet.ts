import type { MobileSessionResponse } from '@repo/types/api';

export interface GoogleAuthSheetProps {
  mode: 'login' | 'create';
  visible: boolean;
  onClose: () => void;
  onAuthenticated: (user: MobileSessionResponse['user']) => void;
}
