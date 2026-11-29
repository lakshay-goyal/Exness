export interface AuthBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onGoogleSelected: (mode: 'login' | 'create') => void;
}
