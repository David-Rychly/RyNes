import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The meal tabs and the list while dishes load. */
export function DishListSkeleton() {
  return (
    <Loading label="Loading dishes" className="flex max-w-4xl flex-col gap-4">
      <Skeleton className="h-11 w-72 rounded-lg" />
      <div className="rounded-lg bg-card px-card">
        <SkeletonRows rows={5} />
      </div>
    </Loading>
  );
}
