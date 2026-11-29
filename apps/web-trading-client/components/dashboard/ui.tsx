'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useId } from 'react';

import { cx, getMarketCode } from './format';
import { sparklinePaths } from './sparkline-svg-paths';

/** Standard dashboard card: rounded-2xl, hairline border, lit top edge. */
export function Panel({
  children,
  className,
  id,
  as: Tag = 'section',
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: 'section' | 'div' | 'article' | 'aside';
}): ReactElement {
  return (
    <Tag id={id} className={cx('surface ring-gradient relative rounded-2xl', className)}>
      {children}
    </Tag>
  );
}

export function PanelHeader({
  title,
  eyebrow,
  icon,
  action,
  className,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <div className={cx('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon ? <IconWell>{icon}</IconWell> : null}
        <div className="min-w-0">
          {eyebrow ? <p className="text-muted-foreground truncate text-xs">{eyebrow}</p> : null}
          <h2 className="truncate text-sm font-medium tracking-tight text-zinc-100">{title}</h2>
        </div>
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  );
}

/** Neumorphic icon well. */
export function IconWell({
  children,
  className,
  size = 'md',
}: {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md';
}): ReactElement {
  return (
    <span
      className={cx(
        'neu-sm flex shrink-0 items-center justify-center text-zinc-300 [&_svg]:size-4',
        size === 'md' ? 'size-9 rounded-xl' : 'size-7 rounded-lg [&_svg]:size-3.5',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Emerald / rose delta pill. `value` null renders a neutral pill. */
export function DeltaPill({
  value,
  children,
  className,
  size = 'sm',
}: {
  value: number | null;
  children: ReactNode;
  className?: string;
  size?: 'xs' | 'sm';
}): ReactElement {
  const tone =
    value === null || !Number.isFinite(value) || value === 0
      ? 'neutral'
      : value > 0
        ? 'up'
        : 'down';
  return (
    <span
      className={cx(
        'tabular inline-flex shrink-0 items-center gap-1 rounded-full border font-mono font-medium',
        size === 'xs' ? 'px-1.5 py-px text-[10px]' : 'px-2 py-0.5 text-[11px]',
        tone === 'up' && 'text-profit border-emerald-400/20 bg-emerald-400/10',
        tone === 'down' && 'text-loss border-rose-500/20 bg-rose-500/10',
        tone === 'neutral' && 'border-hairline bg-white/[0.04] text-zinc-400',
        className,
      )}
    >
      {tone === 'up' ? <ArrowUpRight className="size-3" /> : null}
      {tone === 'down' ? <ArrowDownRight className="size-3" /> : null}
      {children}
    </span>
  );
}

/** Neumorphic segmented control (inset track + raised active thumb). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  className,
  ariaLabel,
}: {
  options: Array<{ value: T; label: ReactNode }>;
  value: T;
  onChange: (value: T) => void;
  size?: 'xs' | 'sm';
  className?: string;
  ariaLabel?: string;
}): ReactElement {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx('neu-inset inline-flex items-center gap-0.5 rounded-xl p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cx(
              'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:outline-none',
              size === 'xs' ? 'h-6 px-2 text-[11px]' : 'h-7 px-2.5 text-xs',
              active
                ? 'neu-sm text-zinc-50'
                : 'border border-transparent text-zinc-500 hover:text-zinc-200',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const glyphStyles: Record<string, { bg: string; ring: string }> = {
  BTC: { bg: 'from-[#f7931a] to-[#c8700c]', ring: 'shadow-[0_0_18px_-4px_rgba(247,147,26,0.55)]' },
  ETH: { bg: 'from-[#8aa1f2] to-[#4f63c9]', ring: 'shadow-[0_0_18px_-4px_rgba(98,126,234,0.55)]' },
  SOL: { bg: 'from-[#9945ff] to-[#14f195]', ring: 'shadow-[0_0_18px_-4px_rgba(153,69,255,0.5)]' },
};

/** Minimal coin mark for BTC / ETH / SOL (falls back to initials). */
export function CoinGlyph({
  symbol,
  size = 'md',
  glow = false,
}: {
  symbol: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  glow?: boolean;
}): ReactElement {
  const code = getMarketCode(symbol);
  const style = glyphStyles[code] ?? { bg: 'from-zinc-500 to-zinc-700', ring: '' };
  const dims = {
    xs: 'size-4',
    sm: 'size-6',
    md: 'size-8',
    lg: 'size-10',
  }[size];
  return (
    <span
      aria-hidden="true"
      className={cx(
        'relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white ring-1 ring-white/15 ring-inset',
        style.bg,
        dims,
        glow && style.ring,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[58%]" fill="currentColor">
        {code === 'BTC' ? (
          <path d="M9 4.5h1.6V3h1.4v1.5h1V3h1.4v1.6c2 .3 3.3 1.3 3.3 3.1 0 1.1-.6 1.9-1.5 2.3 1.3.4 2.1 1.3 2.1 2.7 0 2.2-1.6 3.5-4 3.7V18h-1.4v-1.5h-1V18h-1.4v-1.5H9V15h1V6H9V4.5Zm2.6 1.6v3.3h2.2c1.1 0 1.8-.6 1.8-1.6s-.7-1.7-1.8-1.7h-2.2Zm0 4.8v3.6h2.6c1.3 0 2-.7 2-1.8s-.7-1.8-2-1.8h-2.6Z" />
        ) : code === 'ETH' ? (
          <path d="m12 2.5 5.6 9.4L12 15.2l-5.6-3.3L12 2.5Zm0 13.8 5.6-3.3L12 21.5 6.4 13l5.6 3.3Z" />
        ) : code === 'SOL' ? (
          <path d="M6.6 6h12.2l-1.9 2.2H4.7L6.6 6Zm0 10H18.8l-1.9 2.2H4.7L6.6 16Zm10.3-5H4.7l1.9 2.2h12.2L16.9 11Z" />
        ) : (
          <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="700">
            {code.slice(0, 2)}
          </text>
        )}
      </svg>
    </span>
  );
}

/** Very smooth sparkline (monotone cubic) with soft gradient fill. */
export function Sparkline({
  values,
  positive,
  width = 160,
  height = 48,
  className,
  showDot = true,
}: {
  values: number[];
  positive: boolean;
  width?: number;
  height?: number;
  className?: string;
  showDot?: boolean;
}): ReactElement {
  const gid = useId().replace(/:/g, '');
  const color = positive ? '#34d399' : '#f43f5e';
  const { line, area, last } = sparklinePaths(values, width, height);
  if (!line) {
    return (
      <svg viewBox={`0 0 ${width} ${height}`} className={className} preserveAspectRatio="none">
        <line
          x1="0"
          x2={width}
          y1={height / 2}
          y2={height / 2}
          stroke="rgba(255,255,255,0.12)"
          strokeDasharray="3 4"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-${gid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${gid})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {showDot && last ? (
        <circle cx={last.x} cy={last.y} r="2.5" fill={color} vectorEffect="non-scaling-stroke" />
      ) : null}
    </svg>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  className?: string;
}): ReactElement {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center gap-3 px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? <IconWell className="text-zinc-500">{icon}</IconWell> : null}
      <div>
        <p className="text-sm font-medium text-zinc-200">{title}</p>
        {description ? <p className="text-muted-foreground mt-1 text-xs">{description}</p> : null}
      </div>
    </div>
  );
}

export function LiveDot({ className }: { className?: string }): ReactElement {
  return (
    <span className={cx('relative flex size-2', className)}>
      <span className="bg-profit absolute inline-flex size-full animate-ping rounded-full opacity-50" />
      <span className="bg-profit relative inline-flex size-2 rounded-full" />
    </span>
  );
}
