import { Loading, Skeleton, SkeletonCard } from "@repo/ui/components/skeleton";

/** The numbers row, the nudges and news cards, then three small cards. */
export function OverviewSkeleton() {
  return (
    <Loading label="Loading your job search" className="flex flex-col gap-stack">
      <div className="grid grid-cols-2 gap-stack rounded-lg border bg-surface-side p-card md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-8 w-12" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SkeletonCard rows={3} />
        <SkeletonCard rows={4} />
      </div>
      <div className="grid grid-cols-1 items-start gap-stack md:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard rows={3} />
        <SkeletonCard rows={3} />
        <SkeletonCard rows={2} />
      </div>
    </Loading>
  );
}
