import { LoadingSkeleton, Skeleton } from '@/components/ui/skeleton';

export function WebsiteSkeleton() {
  return (
    <LoadingSkeleton label="Loading website" className="bg-background min-h-screen px-4 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex h-20 items-center justify-between gap-8 border-b border-white/[0.06]">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="hidden h-4 w-72 md:block" />
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>
        <div className="grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-32">
          <div className="space-y-6">
            <Skeleton className="h-6 w-36 rounded-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-3/4" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
            <div className="flex gap-3 pt-3">
              <Skeleton className="h-12 w-36 rounded-full" />
              <Skeleton className="h-12 w-32 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-80 w-full rounded-3xl sm:h-96" />
        </div>
      </div>
    </LoadingSkeleton>
  );
}

export function LoginSkeleton() {
  return (
    <LoadingSkeleton label="Loading sign-in" className="bg-background min-h-[100svh]">
      <div className="grid min-h-[100svh] lg:grid-cols-2">
        <div className="flex flex-col px-4 py-5 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between gap-6">
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-5 w-24" />
          </div>
          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center gap-6 py-12">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-12 w-64 max-w-full" />
            <Skeleton className="h-5 w-full" />
            <div className="surface space-y-5 rounded-2xl p-7">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        </div>
        <div className="hidden p-3 lg:block">
          <Skeleton className="h-[calc(100svh-1.5rem)] w-full rounded-3xl" />
        </div>
      </div>
    </LoadingSkeleton>
  );
}

export function DocsSkeleton() {
  return (
    <LoadingSkeleton
      label="Loading documentation"
      className="bg-background min-h-screen p-4 sm:p-8"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        <Skeleton className="h-10 w-40" />
        <div className="space-y-6 pt-16">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-14 w-full max-w-xl" />
          <Skeleton className="h-5 w-full max-w-lg" />
        </div>
        <div className="flex gap-10">
          <div className="hidden w-56 shrink-0 space-y-5 lg:block">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-5 w-full" />
            ))}
          </div>
          <div className="min-w-0 flex-1 space-y-5">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </LoadingSkeleton>
  );
}
