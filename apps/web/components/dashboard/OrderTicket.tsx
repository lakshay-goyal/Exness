'use client';

import type { ReactElement, ReactNode } from 'react';
import { useState } from 'react';
import { ArrowLeftRight, Minus, Plus } from 'lucide-react';
import { cx, formatCurrency, formatMarketPrice, getMarketCode } from './format';
import type { CryptoAsset } from './types';
import { Panel, PanelHeader } from './ui';

const LEVERAGE_PRESETS = [1, 5, 10, 50, 100];
const SLIPPAGE_PRESETS = ['0.1', '0.5', '1'];

type OrderTicketProps = {
  asset: CryptoAsset | null;
  orderVolume: string;
  onOrderVolumeChange: (value: string) => void;
  orderVolumeNumber: number;
  leverage: string;
  onLeverageChange: (value: string) => void;
  leverageNumber: number;
  leverageIsValid: boolean;
  takeProfit: string;
  onTakeProfitChange: (value: string) => void;
  stopLoss: string;
  onStopLossChange: (value: string) => void;
  slippage: string;
  onSlippageChange: (value: string) => void;
  marginRequired: number | null;
  estimatedFreeMargin: number | null;
  loading: boolean;
  onSubmit: (type: 'buy' | 'sell') => void;
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}): ReactElement {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs">{label}</span>
        {hint ? <span className="text-[11px] text-zinc-600">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

const wellInput =
  'tabular w-full min-w-0 bg-transparent font-mono text-sm text-zinc-100 outline-none placeholder:text-zinc-600 disabled:opacity-60 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

export function OrderTicket({
  asset,
  orderVolume,
  onOrderVolumeChange,
  orderVolumeNumber,
  leverage,
  onLeverageChange,
  leverageNumber,
  leverageIsValid,
  takeProfit,
  onTakeProfitChange,
  stopLoss,
  onStopLossChange,
  slippage,
  onSlippageChange,
  marginRequired,
  estimatedFreeMargin,
  loading,
  onSubmit,
}: OrderTicketProps): ReactElement {
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const isBuy = side === 'buy';
  const code = asset ? getMarketCode(asset.symbol) : '--';
  const entry = asset ? (isBuy ? asset.ask : asset.bid) : null;
  const notional = asset ? asset.price * orderVolumeNumber : null;
  const disabled = loading || !asset;

  return (
    <Panel id="trade" className="flex h-full scroll-mt-24 flex-col p-5 sm:p-6">
      <PanelHeader
        icon={<ArrowLeftRight />}
        eyebrow="Market order"
        title={`Trade ${code}/USDC`}
        action={
          <span className="border-hairline-strong tabular rounded-md border px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            Spread {asset ? formatMarketPrice(Math.max(asset.ask - asset.bid, 0)) : '--'}
          </span>
        }
      />

      {/* Buy / Sell toggle — neumorphic segmented */}
      <div
        className="neu-inset mt-5 grid grid-cols-2 gap-1 rounded-2xl p-1"
        role="radiogroup"
        aria-label="Order side"
      >
        {(['sell', 'buy'] as const).map((s) => {
          const active = side === s;
          const buy = s === 'buy';
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSide(s)}
              className={cx(
                'flex flex-col items-start rounded-xl px-3.5 py-2.5 text-left transition-all duration-200',
                active
                  ? cx(
                      'neu-sm',
                      buy
                        ? 'shadow-[0_0_24px_-10px_rgba(52,211,153,0.7)]'
                        : 'shadow-[0_0_24px_-10px_rgba(244,63,94,0.7)]',
                    )
                  : 'border border-transparent opacity-60 hover:opacity-100',
              )}
            >
              <span
                className={cx(
                  'text-xs font-semibold tracking-wide uppercase',
                  active ? (buy ? 'text-profit' : 'text-loss') : 'text-zinc-400',
                )}
              >
                {buy ? 'Buy / Long' : 'Sell / Short'}
              </span>
              <span className="tabular mt-0.5 font-mono text-sm text-zinc-100">
                {formatMarketPrice(buy ? asset?.ask : asset?.bid)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-5">
        <Field label="Volume" hint="lots">
          <div className="neu-inset flex h-11 items-center gap-1 rounded-xl px-1">
            <button
              type="button"
              aria-label="Decrease volume"
              className="neu-sm neu-pressable flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-300 disabled:opacity-40"
              onClick={() =>
                onOrderVolumeChange(Math.max(0.01, orderVolumeNumber - 0.01).toFixed(2))
              }
              disabled={loading}
            >
              <Minus className="size-3.5" />
            </button>
            <input
              value={orderVolume}
              onChange={(event) => onOrderVolumeChange(event.target.value)}
              className={cx(wellInput, 'text-center text-base')}
              disabled={loading}
              inputMode="decimal"
              aria-label="Volume"
            />
            <button
              type="button"
              aria-label="Increase volume"
              className="neu-sm neu-pressable flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-300 disabled:opacity-40"
              onClick={() => onOrderVolumeChange((orderVolumeNumber + 0.01).toFixed(2))}
              disabled={loading}
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </Field>

        <Field label="Leverage" hint={leverageIsValid ? `${leverageNumber}x` : 'invalid'}>
          <div className="grid grid-cols-6 gap-1.5">
            {LEVERAGE_PRESETS.map((preset) => {
              const active = leverageNumber === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onLeverageChange(String(preset))}
                  disabled={loading}
                  className={cx(
                    'neu-sm neu-pressable tabular h-9 rounded-lg font-mono text-xs transition-colors',
                    active ? 'text-zinc-50' : 'text-zinc-500 hover:text-zinc-200',
                  )}
                >
                  {preset}x
                </button>
              );
            })}
            <label
              className="neu-inset flex h-9 items-center rounded-lg px-2"
              title="Custom leverage"
            >
              <input
                value={leverage}
                onChange={(event) => onLeverageChange(event.target.value)}
                className={cx(wellInput, 'text-center text-xs')}
                disabled={loading}
                type="number"
                step="1"
                min="1"
                aria-label="Custom leverage"
              />
            </label>
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Take profit">
            <label className="neu-inset flex h-10 items-center gap-2 rounded-xl px-3 focus-within:ring-1 focus-within:ring-emerald-400/30">
              <span className="bg-profit size-1.5 shrink-0 rounded-full" />
              <input
                placeholder="Not set"
                value={takeProfit}
                onChange={(event) => onTakeProfitChange(event.target.value)}
                className={wellInput}
                disabled={loading}
                type="number"
                step="0.01"
                min="0"
                aria-label="Take profit"
              />
            </label>
          </Field>
          <Field label="Stop loss">
            <label className="neu-inset flex h-10 items-center gap-2 rounded-xl px-3 focus-within:ring-1 focus-within:ring-rose-400/30">
              <span className="bg-loss size-1.5 shrink-0 rounded-full" />
              <input
                placeholder="Not set"
                value={stopLoss}
                onChange={(event) => onStopLossChange(event.target.value)}
                className={wellInput}
                disabled={loading}
                type="number"
                step="0.01"
                min="0"
                aria-label="Stop loss"
              />
            </label>
          </Field>
        </div>

        <Field label="Slippage tolerance">
          <div className="flex items-center gap-1.5">
            {SLIPPAGE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={slippage === preset}
                onClick={() => onSlippageChange(preset)}
                disabled={loading}
                className={cx(
                  'neu-sm neu-pressable tabular h-9 flex-1 rounded-lg font-mono text-xs',
                  slippage === preset ? 'text-zinc-50' : 'text-zinc-500 hover:text-zinc-200',
                )}
              >
                {preset}%
              </button>
            ))}
            <label className="neu-inset flex h-9 flex-1 items-center gap-1 rounded-lg px-2">
              <input
                placeholder="0.5"
                value={slippage}
                onChange={(event) => onSlippageChange(event.target.value)}
                className={cx(wellInput, 'text-right text-xs')}
                disabled={loading}
                type="number"
                step="0.1"
                min="0"
                aria-label="Slippage percent"
              />
              <span className="text-xs text-zinc-600">%</span>
            </label>
          </div>
        </Field>
      </div>

      {/* Summary */}
      <dl className="border-hairline mt-5 space-y-2 rounded-xl border bg-white/[0.015] p-3.5 text-xs">
        {[
          { k: 'Entry price', v: formatMarketPrice(entry) },
          { k: 'Notional value', v: formatCurrency(notional) },
          { k: 'Margin required', v: formatCurrency(marginRequired) },
          {
            k: 'Free margin after',
            v: formatCurrency(estimatedFreeMargin),
            tone: (estimatedFreeMargin ?? 0) >= 0 ? 'text-profit' : 'text-loss',
          },
          { k: 'Leverage', v: leverageIsValid ? `${leverageNumber}x` : '--' },
        ].map((row) => (
          <div key={row.k} className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">{row.k}</dt>
            <dd className={cx('tabular font-mono text-zinc-200', row.tone)}>{row.v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => onSubmit(side)}
          disabled={disabled}
          className={cx(
            'group relative flex h-14 w-full items-center justify-between overflow-hidden rounded-2xl px-5 text-left font-semibold transition-all duration-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50',
            isBuy
              ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 text-emerald-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_32px_-12px_rgba(52,211,153,0.8)] hover:from-emerald-200 hover:to-emerald-400'
              : 'bg-gradient-to-b from-rose-400 to-rose-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_32px_-12px_rgba(244,63,94,0.8)] hover:from-rose-300 hover:to-rose-500',
          )}
        >
          <span className="text-base">
            {loading ? 'Placing order…' : `${isBuy ? 'Buy' : 'Sell'} ${code}`}
          </span>
          <span className="tabular font-mono text-sm opacity-80">
            {orderVolume || '0'} @ {formatMarketPrice(entry)}
          </span>
        </button>
        <p className="mt-3 text-center text-[11px] text-zinc-600">
          Executes at market · {isBuy ? 'ask' : 'bid'} price, within {slippage || '0'}% slippage
        </p>
      </div>
    </Panel>
  );
}
