import { Loading, SkeletonCard } from "@repo/ui/components/skeleton";

/** This week and the recent workouts while they load. */
export function OverviewSkeleton() {
  return (
    <Loading label="Loading your workouts" className="flex max-w-2xl flex-col gap-stack">
      <SkeletonCard rows={1} />
      <SkeletonCard rows={3} />
    </Loading>
  );
}
