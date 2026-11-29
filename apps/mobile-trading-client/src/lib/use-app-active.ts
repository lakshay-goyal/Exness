import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** True while the app is in the foreground; background polling is wasted battery and data. */
export function useAppActive(): boolean {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setActive(state === 'active');
    });
    return () => subscription.remove();
  }, []);
  return active;
}
