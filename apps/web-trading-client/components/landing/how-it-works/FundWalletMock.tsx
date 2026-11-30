'use client';

import { ArrowDownLeft, Gift } from 'lucide-react';
import type { ReactElement } from 'react';

import { Label } from './StepCard';

const TXNS = [
  { label: 'Demo credit', sub: 'Welcome bonus', amount: '+$5,000.00', icon: Gift },
  { label: 'USDT deposit', sub: 'TRC-20 · confirmed', amount: '+$4,250.00', icon: ArrowDownLeft },
  { label: 'USDT deposit', sub: 'ERC-20 · confirmed', amount: '+$750.00', icon: ArrowDownLeft },
] as const;

export function FundWalletMock(): ReactElement {
  return (
    <div className="grid items-end gap-4 px-6 pb-6 md:px-8 md:pb-8 @lg:grid-cols-[1fr_1.1fr]">
      <div className="neu rounded-2xl p-5 text-left">
        <Label>Available balance</Label>
        <p className="font-display tabular mt-2 text-3xl font-medium tracking-tight text-white">
          $10,000<span className="text-zinc-500">.00</span>
        </p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
          <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-zinc-500 to-white" />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
          <span>Free margin 72%</span>
          <span>Used 28%</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <span className="flex h-8 items-center justify-center rounded-full bg-white text-xs font-medium text-black">
            Deposit
          </span>
          <span className="neu-sm flex h-8 items-center justify-center rounded-full text-xs text-zinc-300">
            Withdraw
          </span>
        </div>
      </div>
      <div className="rounded-2xl border border-white/[0.05] bg-white/[0.015] px-4 py-2">
        <div className="flex items-center justify-between border-b border-white/[0.05] py-2">
          <Label>Recent activity</Label>
          <span className="font-mono text-[10px] text-zinc-600">USDT</span>
        </div>
        <ul className="flex flex-col">
          {TXNS.map(({ label, sub, amount, icon: Icon }, i) => (
            <li
              key={`${label}-${i}`}
              className="border-hairline flex items-center gap-3 border-b py-3 text-left last:border-b-0"
            >
              <span className="neu-sm flex size-8 shrink-0 items-center justify-center rounded-full">
                <Icon className="size-3.5 text-zinc-300" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-zinc-200">{label}</span>
                <span className="block truncate text-[11px] text-zinc-500">{sub}</span>
              </span>
              <span className="text-profit tabular font-mono text-xs">{amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
