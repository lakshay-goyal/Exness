import { LoadingSkeleton, Skeleton } from '@/components/ui/skeleton';

export function KpiCardsSkeleton() {
  return (
    <LoadingSkeleton label="Loading account overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="surface space-y-5 rounded-2xl p-5">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-3 w-full max-w-44" />
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}

export function MarketCardsSkeleton() {
  return (
    <LoadingSkeleton label="Loading live markets">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="surface space-y-5 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-xl" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-14 w-full" />
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}

export function ChartSkeleton() {
  return (
    <LoadingSkeleton label="Loading price chart" className="h-full min-h-[360px] p-5">
      <div className="flex h-[300px] items-end gap-3 border-b border-white/[0.06] pb-4">
        {[35, 48, 42, 64, 55, 74, 62, 80, 70, 90, 78, 96].map((height, index) => (
          <Skeleton key={index} className="flex-1 rounded-t-md" style={{ height: `${height}%` }} />
        ))}
      </div>
      <div className="mt-4 flex justify-between">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-3 w-10" />
        ))}
      </div>
    </LoadingSkeleton>
  );
}

export function OrderTicketSkeleton() {
  return (
    <LoadingSkeleton label="Loading order ticket" className="surface rounded-2xl p-5">
      <div className="space-y-6">
        <Skeleton className="h-6 w-32" />
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
        ))}
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </LoadingSkeleton>
  );
}

export function TickerSkeleton() {
  return (
    <LoadingSkeleton
      label="Connecting to live market stream"
      className="border-b border-white/[0.06]"
    >
      <div className="flex h-11 items-center gap-8 overflow-hidden px-6">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-4 w-48 shrink-0" />
        ))}
      </div>
    </LoadingSkeleton>
  );
}

export function OrderRowsSkeleton() {
  return (
    <LoadingSkeleton
      label="Loading orders"
      className="border-hairline overflow-hidden rounded-xl border"
    >
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex h-14 items-center gap-4 px-4">
          <Skeleton className="size-6 rounded-full" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="ml-auto h-3 w-40" />
        </div>
      ))}
    </LoadingSkeleton>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="bg-background flex min-h-screen">
      <aside
        aria-hidden="true"
        className="hidden w-[248px] shrink-0 space-y-8 border-r border-white/[0.06] p-6 lg:block"
      >
        <Skeleton className="h-8 w-36" />
        {[0, 1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-10 w-full" />
        ))}
      </aside>
      <div className="min-w-0 flex-1">
        <LoadingSkeleton label="Loading dashboard" className="border-b border-white/[0.06] p-5">
          <Skeleton className="h-6 w-40" />
        </LoadingSkeleton>
        <TickerSkeleton />
        <div className="space-y-4 p-4 sm:p-6">
          <Skeleton className="my-6 h-8 w-64 max-w-full" />
          <KpiCardsSkeleton />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="surface overflow-hidden rounded-2xl">
              <Skeleton className="m-5 h-8 w-40" />
              <ChartSkeleton />
            </div>
            <OrderTicketSkeleton />
          </div>
          <MarketCardsSkeleton />
          <OrderRowsSkeleton />
        </div>
      </div>
    </div>
  );
}
