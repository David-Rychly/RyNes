import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The upload button and the list while CV versions load. */
export function CvVersionsSkeleton() {
  return (
    <Loading label="Loading CV versions" className="flex flex-col gap-stack">
      <Skeleton className="h-9 w-44 rounded-md" />
      <div className="rounded-lg border bg-surface-side px-card">
        <SkeletonRows rows={3} />
      </div>
    </Loading>
  );
}
