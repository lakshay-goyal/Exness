'use client';

import { type ReactElement, type ReactNode } from 'react';

export function TableShell({
  head,
  children,
}: {
  head: ReactNode;
  children: ReactNode;
}): ReactElement {
  return (
    <div className="border-hairline max-h-[460px] overflow-auto rounded-xl border">
      <table className="w-full min-w-[960px] border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-[rgb(14_14_18/0.92)] backdrop-blur-md">
          <tr className="shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)]">{head}</tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">{children}</tbody>
      </table>
    </div>
  );
}
