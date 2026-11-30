'use client';

import type { SidebarProps } from '@repo/shared-contracts/web-trading-client/components/dashboard/markets/Sidebar';
import { LogOut } from 'lucide-react';

import { cx, initialsFromEmail } from '../shared/format';

export function SidebarAccountCard({
  isRail,
  email,
  onLogout,
}: Pick<SidebarProps, 'email' | 'onLogout'> & { isRail: boolean }) {
  return (
    <div
      className={cx(
        'relative shrink-0 border-t border-white/[0.05] py-3',
        isRail ? 'px-3' : 'px-4',
      )}
    >
      <div
        className={cx(
          'flex items-center gap-3 rounded-xl',
          isRail ? 'flex-col' : 'border-hairline border bg-white/[0.02] p-2',
        )}
      >
        <span className="neu-sm flex size-9 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold text-zinc-200">
          {initialsFromEmail(email)}
        </span>
        {!isRail ? (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-100">Trader account</p>
            <p className="truncate text-xs text-zinc-500" title={email ?? undefined}>
              {email || 'Signed in'}
            </p>
          </div>
        ) : null}
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );
}
