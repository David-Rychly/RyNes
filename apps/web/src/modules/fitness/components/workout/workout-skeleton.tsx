import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** The header and a few exercises while the workout opens. */
export function WorkoutSkeleton() {
  return (
    <Loading label="Opening the workout" className="flex max-w-2xl flex-col gap-stack">
      <div className="flex items-center gap-3 py-3">
        <Skeleton className="size-11 rounded-md" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-11 w-24 rounded-md" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3 rounded-lg border bg-surface-side p-card">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
          {[0, 1, 2].map((j) => (
            <Skeleton key={j} className="h-11 w-full rounded-md" />
          ))}
        </div>
      ))}
    </Loading>
  );
}
