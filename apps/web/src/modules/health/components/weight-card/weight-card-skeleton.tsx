import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The weight card while the numbers load. */
export function WeightCardSkeleton() {
  return (
    <Loading
      label="Loading your weight"
      className="flex flex-col gap-stack rounded-lg bg-card p-card"
    >
      <Skeleton className="h-5 w-24" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-3 w-48" />
      </div>
      <Skeleton className="h-44 w-full" />
      <SkeletonRows rows={3} />
    </Loading>
  );
}
