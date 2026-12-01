import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** The page header, the numbers and a few exercises while a workout loads. */
export function WorkoutDetailSkeleton() {
  return (
    <Loading label="Loading the workout" className="flex max-w-2xl flex-col gap-stack">
      <div className="flex items-center gap-4 pb-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-48" />
      </div>
      <div className="grid grid-cols-2 gap-3 rounded-lg bg-card p-card sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-20" />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3 rounded-lg border bg-surface-side p-card">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-16 w-40" />
        </div>
      ))}
    </Loading>
  );
}
