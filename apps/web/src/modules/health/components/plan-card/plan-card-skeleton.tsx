import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The plan card while the numbers load. */
export function PlanCardSkeleton() {
  return (
    <Loading
      label="Loading your plan"
      className="flex flex-col gap-stack rounded-lg border bg-surface-side p-card"
    >
      <Skeleton className="h-5 w-24" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-44" />
      </div>
      <SkeletonRows rows={4} />
    </Loading>
  );
}
