// import "@repo/web-ui/styles.css";
import './globals.css';

import type { Metadata } from 'next';
import { Geist, Geist_Mono, Inter_Tight } from 'next/font/google';
import type { ReactElement, ReactNode } from 'react';

import { AuthProvider } from '@/context/AuthContext';
import { StoreProvider } from '@/lib/store/StoreProvider';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono-face' });
const display = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'CryptoCFD — Trade Crypto CFDs with Precision & Power',
  description:
    'Institutional-grade crypto CFD trading platform with event-driven architecture and real-time execution.',
};

export default function RootLayout({ children }: { children: ReactNode }): ReactElement {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geist.variable} ${geistMono.variable} ${display.variable} ${geist.className} bg-background text-foreground min-h-screen`}
      >
        <StoreProvider>
          <AuthProvider>{children}</AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
