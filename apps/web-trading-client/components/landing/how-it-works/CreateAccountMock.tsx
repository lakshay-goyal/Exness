'use client';

import { Check, Inbox, Mail } from 'lucide-react';
import type { ReactElement } from 'react';

import { Label } from './StepCard';

/* ------------------------------------------------------------------ */
/* Step visuals                                                        */
/* ------------------------------------------------------------------ */

export function CreateAccountMock(): ReactElement {
  return (
    <div className="grid gap-4 px-6 pb-6 md:px-8 md:pb-8 @lg:grid-cols-2">
      {/* sign-in form */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-white/[0.05] bg-white/[0.015] p-4">
        <div className="flex items-center gap-2.5">
          <span className="neu-sm flex size-8 items-center justify-center rounded-lg">
            <Mail className="size-4 text-zinc-300" />
          </span>
          <span className="text-sm font-medium text-zinc-200">Sign in with email</span>
        </div>
        <div>
          <span className="mb-1.5 block">
            <Label>Email address</Label>
          </span>
          <div className="neu-inset flex h-10 items-center rounded-lg px-3 text-sm text-zinc-200">
            satoshi@cryptocfd.io
            <span className="animate-pulse-soft ml-px h-4 w-px bg-white" />
          </div>
        </div>
        <div className="flex h-10 items-center justify-center rounded-full bg-white text-sm font-medium text-black shadow-[0_8px_24px_-8px_rgb(255_255_255/0.35)]">
          Continue with email
        </div>
      </div>

      {/* inbox preview */}
      <div className="flex flex-col rounded-2xl border border-white/[0.05] bg-black/30 p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-zinc-400">
            <Inbox className="size-3.5" />
            Inbox
          </span>
          <span className="font-mono text-[10px] text-zinc-600">now</span>
        </div>
        <div className="mt-3 flex items-start gap-3 rounded-xl bg-white/[0.04] p-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-black">
            C
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium text-zinc-100">CryptoCFD</span>
              <span className="size-1.5 shrink-0 rounded-full bg-white" />
            </span>
            <span className="block truncate text-xs text-zinc-300">Your sign-in link</span>
            <span className="block truncate text-xs text-zinc-500">
              Tap to sign in. Expires in 10 minutes.
            </span>
          </span>
        </div>
        <div className="mt-auto flex items-center gap-2 pt-4 text-xs text-zinc-400">
          <span className="bg-profit/15 text-profit flex size-4 items-center justify-center rounded-full">
            <Check className="size-2.5" strokeWidth={3} />
          </span>
          Magic link sent · no password needed
        </div>
      </div>
    </div>
  );
}
