'use client';

import { useEffect, useRef, useState } from 'react';
import type { CryptoAsset, PriceHistory } from './types';

const MAX_SAMPLES = 80;
const SAMPLE_MS = 1500;

/**
 * Samples the live price map on a fixed cadence to build sparklines and a
 * per-session open price (first price seen) for change percentages. Purely
 * derived from the existing realtime state — no extra network traffic.
 */
export function usePriceHistory(data: Record<string, CryptoAsset>): PriceHistory {
  const dataRef = useRef(data);
  const [history, setHistory] = useState<PriceHistory>({});

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    const sample = () =>
      setHistory((prev) => {
        let changed = false;
        const next: PriceHistory = { ...prev };
        for (const [symbol, asset] of Object.entries(dataRef.current)) {
          if (!Number.isFinite(asset.price) || asset.price <= 0) continue;
          const entry = prev[symbol];
          next[symbol] = {
            open: entry?.open ?? asset.price,
            samples: entry ? [...entry.samples, asset.price].slice(-MAX_SAMPLES) : [asset.price],
          };
          changed = true;
        }
        return changed ? next : prev;
      });

    const kickoff = setTimeout(sample, 400);
    const id = setInterval(sample, SAMPLE_MS);
    return () => {
      clearTimeout(kickoff);
      clearInterval(id);
    };
  }, []);

  return history;
}
