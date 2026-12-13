import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The filters card, the count and sort line, and the table while applications load. */
export function ApplicationListSkeleton() {
  return (
    <Loading label="Loading applications" className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 rounded-lg border bg-surface-side p-card sm:grid-cols-3 lg:grid-cols-[2fr_repeat(3,1fr)]">
        <Skeleton className="h-8 sm:col-span-3 lg:col-span-1" />
        <Skeleton className="h-8" />
        <Skeleton className="h-8" />
        <Skeleton className="h-8" />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-8 w-56" />
      </div>
      <div className="rounded-lg bg-card px-card">
        <SkeletonRows rows={6} />
      </div>
    </Loading>
  );
}
