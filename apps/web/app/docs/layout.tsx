import type { Metadata } from 'next';
import type { ReactElement, ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Docs — CryptoCFD',
  description:
    'CryptoCFD developer documentation: event-driven architecture, infrastructure deep-dives, REST endpoints and the interactive API reference.',
};

export default function DocsLayout({ children }: { children: ReactNode }): ReactElement {
  return <>{children}</>;
}
