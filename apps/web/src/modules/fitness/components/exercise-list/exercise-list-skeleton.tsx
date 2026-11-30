import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** The search, the chips and a group of exercises while the list loads. */
export function ExerciseListSkeleton() {
  return (
    <Loading label="Loading exercises" className="flex max-w-4xl flex-col gap-4">
      <Skeleton className="h-11 w-full rounded-md" />
      <div className="flex flex-wrap gap-2">
        {[48, 64, 56, 88, 52, 60, 48].map((w, i) => (
          <Skeleton key={i} className="h-9 rounded-sm" style={{ width: w }} />
        ))}
      </div>
      <div className="flex flex-col gap-2 rounded-lg border bg-surface-side p-card">
        <Skeleton className="h-5 w-28" />
        <SkeletonRows rows={5} />
      </div>
    </Loading>
  );
}
