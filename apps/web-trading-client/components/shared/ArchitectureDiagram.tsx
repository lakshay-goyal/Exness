import type { ReactElement } from 'react';

import { cn } from '@/lib/utils';

import { Lanes } from './architecture/Lanes';
import { TopologyLegend } from './architecture/TopologyLegend';
import { TopologySvg } from './architecture/TopologySvg';

/** Framed, animated system topology. SVG on md+, flow lanes on phones. */
export function ArchitectureDiagram({
  caption = 'system topology · v1',
  className,
}: {
  caption?: string;
  className?: string;
}): ReactElement {
  return (
    <div className={cn('surface ring-gradient relative overflow-hidden rounded-3xl', className)}>
      <div className="border-hairline flex items-center justify-between gap-4 border-b px-5 py-3">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/10" />
          <span className="size-2.5 rounded-full bg-white/5" />
        </div>
        <span className="text-muted-foreground truncate font-mono text-[11px] tracking-wider uppercase">
          {caption}
        </span>
        <span className="text-profit inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase">
          <span className="bg-profit animate-pulse-soft size-1.5 rounded-full" /> live
        </span>
      </div>
      <div className="hidden px-6 pt-8 pb-5 md:block lg:px-8">
        <TopologySvg />
        <TopologyLegend className="border-hairline mt-4 border-t pt-4" />
      </div>
      <Lanes />
    </div>
  );
}
