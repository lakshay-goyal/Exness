'use client';

import { type ReactElement, type ReactNode, useState } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './index';

/** One store per browser tab (and per request during SSR, never shared). */
export function StoreProvider({ children }: { children: ReactNode }): ReactElement {
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}
