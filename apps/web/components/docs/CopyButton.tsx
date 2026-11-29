'use client';

import { Check, Copy } from 'lucide-react';
import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';

export function CopyButton({ value }: { value: string }): ReactElement {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
      aria-label={copied ? 'Copied' : 'Copy to clipboard'}
      className="text-muted-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-white/[0.06] hover:text-white"
    >
      {copied ? <Check className="size-3.5 text-emerald-300" /> : <Copy className="size-3.5" />}
    </button>
  );
}
