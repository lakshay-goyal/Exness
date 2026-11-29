import type { ReactElement, ReactNode } from 'react';

import { CopyButton } from '@/components/docs/CopyButton';
import { cn } from '@/lib/utils';

/* Tiny regex highlighters — enough for JSON payloads and curl snippets,
 * no runtime dependency and no client JS. */

const JSON_TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
const SHELL_TOKEN =
  /(#[^\n]*)|(\bcurl\b)|(\s-{1,2}[A-Za-z]+)|("(?:\\.|[^"\\])*"|'[^']*')|(\$[A-Z_]+)/g;

function tokenize(
  src: string,
  re: RegExp,
  classify: (m: RegExpExecArray) => string | null,
): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  re.lastIndex = 0;
  for (let m = re.exec(src); m !== null; m = re.exec(src)) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const cls = classify(m);
    out.push(
      cls ? (
        <span key={i++} className={cls}>
          {m[0]}
        </span>
      ) : (
        m[0]
      ),
    );
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push(src.slice(last));
  return out;
}

function highlightJson(src: string): ReactNode[] {
  return tokenize(src, JSON_TOKEN, (m) => {
    if (m[1] !== undefined) return m[2] ? 'text-white/90' : 'text-emerald-300/90';
    if (m[3] !== undefined) return 'text-violet-300';
    return 'text-amber-200/90';
  });
}

function highlightShell(src: string): ReactNode[] {
  return tokenize(src, SHELL_TOKEN, (m) => {
    if (m[1] !== undefined) return 'text-zinc-600 italic';
    if (m[2] !== undefined) return 'text-white';
    if (m[3] !== undefined) return 'text-zinc-500';
    if (m[4] !== undefined) return 'text-emerald-300/90';
    return 'text-amber-200/90';
  });
}

export function CodeBlock({
  title,
  code,
  lang,
  meta,
  wrap,
  className,
}: {
  title: string;
  wrap?: boolean;
  code: string;
  lang: 'json' | 'bash';
  meta?: ReactNode;
  className?: string;
}): ReactElement {
  return (
    <div className={cn('neu-inset min-w-0 overflow-hidden rounded-xl', className)}>
      <div className="border-hairline flex items-center justify-between gap-3 border-b px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            {title}
          </span>
          {meta}
        </div>
        <CopyButton value={code} />
      </div>
      <pre
        className={cn(
          'overflow-auto p-3.5 font-mono text-[12px] leading-[1.65] text-zinc-400',
          wrap ? '[overflow-wrap:anywhere] whitespace-pre-wrap' : 'max-h-80',
        )}
      >
        <code>{lang === 'json' ? highlightJson(code) : highlightShell(code)}</code>
      </pre>
    </div>
  );
}
