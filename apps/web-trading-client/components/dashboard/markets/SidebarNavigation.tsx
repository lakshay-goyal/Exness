'use client';

import type {
  NavItem,
  SidebarProps,
} from '@repo/shared-contracts/web-trading-client/components/dashboard/markets/Sidebar';
import { ArrowLeftRight, BookOpen, ChartSpline, History, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';

import { cx } from '../shared/format';

const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Overview', icon: LayoutDashboard, href: '#overview' },
  { key: 'chart', label: 'Chart', icon: ChartSpline, href: '#markets' },
  { key: 'trade', label: 'Order ticket', icon: ArrowLeftRight, href: '#trade' },
  { key: 'positions', label: 'Positions', icon: History, href: '#positions' },
  { key: 'docs', label: 'Docs', icon: BookOpen, href: '/docs', badge: 'API' },
];

export function SidebarNavigation({
  isRail,
  active,
  onNavigate,
  onCloseMobile,
  positions,
}: Pick<SidebarProps, 'active' | 'onNavigate' | 'onCloseMobile' | 'positions'> & {
  isRail: boolean;
}) {
  return (
    <nav aria-label="Sections" className="mt-5">
      {isRail ? (
        <div className="divider-glow mx-auto mb-2 w-8 opacity-60" />
      ) : (
        <p className="mb-1.5 px-2 text-[11px] font-medium tracking-[0.14em] text-zinc-600 uppercase">
          Jump to
        </p>
      )}
      <ul className="space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.key;
          const Icon = item.icon;
          const className = cx(
            'group relative flex h-9 w-full items-center gap-3 rounded-xl text-left text-sm transition-all duration-200',
            isRail ? 'justify-center px-0' : 'px-3',
            isActive
              ? 'bg-white/[0.04] text-zinc-50'
              : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-100',
          );
          const content = (
            <>
              <Icon
                className={cx(
                  'size-[17px] shrink-0 transition-colors',
                  isActive ? 'text-zinc-50' : 'text-zinc-500 group-hover:text-zinc-300',
                )}
              />
              {!isRail ? (
                <>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.key === 'positions' && positions.length > 0 ? (
                    <span className="border-hairline-strong tabular rounded-md border px-1.5 font-mono text-[10px] text-zinc-400">
                      {positions.length}
                    </span>
                  ) : null}
                  {item.badge ? (
                    <span className="rounded-md bg-violet-500/10 px-1.5 py-px text-[10px] font-medium text-violet-300 ring-1 ring-violet-400/20 ring-inset">
                      {item.badge}
                    </span>
                  ) : null}
                </>
              ) : null}
            </>
          );
          const handle = () => {
            onNavigate(item.key);
            onCloseMobile();
          };
          return (
            <li key={item.key}>
              {item.href.startsWith('/') ? (
                <Link
                  href={item.href}
                  className={className}
                  title={isRail ? item.label : undefined}
                  onClick={handle}
                >
                  {content}
                </Link>
              ) : (
                <a
                  href={item.href}
                  className={className}
                  title={isRail ? item.label : undefined}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={handle}
                >
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
