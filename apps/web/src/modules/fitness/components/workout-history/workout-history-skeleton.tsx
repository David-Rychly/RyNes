import { Loading, SkeletonCard } from "@repo/ui/components/skeleton";

/** The workout list while it loads: a month or two of rows. */
export function WorkoutHistorySkeleton() {
  return (
    <Loading label="Loading workouts" className="flex max-w-2xl flex-col gap-stack">
      <SkeletonCard rows={4} />
      <SkeletonCard rows={2} />
    </Loading>
  );
}
