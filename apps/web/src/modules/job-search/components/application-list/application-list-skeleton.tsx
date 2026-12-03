import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The filters card and the table while applications load. */
export function ApplicationListSkeleton() {
  return (
    <Loading label="Loading applications" className="flex flex-col gap-4">
      <div className="flex flex-col gap-stack rounded-lg border bg-surface-side p-card">
        <Skeleton className="h-11 w-full max-w-xl" />
        <div className="flex flex-wrap gap-2">
          {[20, 28, 16, 20, 16, 24].map((w, i) => (
            <Skeleton key={i} className="h-11 rounded-sm" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
      </div>
      <Skeleton className="h-4 w-48" />
      <div className="rounded-lg bg-card px-card">
        <SkeletonRows rows={6} />
      </div>
    </Loading>
  );
}
