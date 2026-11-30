'use client';

import { AlertTriangle } from 'lucide-react';
import { type ReactElement } from 'react';

import { EmptyState } from '../../shared/ui';

/** A failed first load. Later poll failures keep the last rows on screen instead. */
export function ListError({ message }: { message: string }): ReactElement {
  return (
    <div role="alert" className="border-hairline rounded-xl border border-dashed">
      <EmptyState
        icon={<AlertTriangle />}
        title="Couldn't load positions"
        description={`${message}. Retrying automatically.`}
      />
    </div>
  );
}
