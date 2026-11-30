import type { ReactElement } from 'react';

const TICK_PATH =
  'M0,58 L14,54 L26,57 L38,48 L52,51 L64,42 L78,46 L90,36 L104,40 L116,30 L130,34 L142,26 L156,31 L168,22 L182,25 L194,16 L208,20 L220,12 L232,15 L240,10';

export function RealtimeVisual(): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-300">
          BTC<span className="text-zinc-600">/USDT</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="tabular font-mono text-zinc-100">97,412.80</span>
          <span className="bg-profit/10 text-profit tabular rounded-full px-1.5 py-0.5 font-mono text-[10px]">
            +2.41%
          </span>
        </span>
      </div>
      <div className="relative">
        <svg
          viewBox="0 0 240 70"
          className="h-24 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="wc-rt-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--profit)' }} stopOpacity="0.22" />
              <stop offset="100%" style={{ stopColor: 'var(--profit)' }} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[18, 36, 54].map((y) => (
            <line
              key={y}
              x1="0"
              x2="240"
              y1={y}
              y2={y}
              stroke="rgb(255 255 255 / 0.04)"
              strokeDasharray="2 4"
            />
          ))}
          <path d={`${TICK_PATH} L240,70 L0,70 Z`} fill="url(#wc-rt-fill)" />
          <path
            d={TICK_PATH}
            pathLength={1}
            fill="none"
            className="wc-draw stroke-profit"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute top-[14%] right-0 flex size-2.5 translate-x-1/2 items-center justify-center">
          <span className="bg-profit/60 absolute inline-flex size-full animate-ping rounded-full" />
          <span className="bg-profit relative inline-flex size-1.5 rounded-full" />
        </span>
      </div>
      <div className="flex justify-between font-mono text-[10px] text-zinc-600">
        <span>Binance WS</span>
        <span>~120ms tick</span>
      </div>
    </div>
  );
}
