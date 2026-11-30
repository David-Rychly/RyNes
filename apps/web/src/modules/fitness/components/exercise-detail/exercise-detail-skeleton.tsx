import { Loading, Skeleton, SkeletonCard } from "@repo/ui/components/skeleton";

/** The page header, the main card and the progress card while an exercise loads. */
export function ExerciseDetailSkeleton() {
  return (
    <Loading label="Loading the exercise" className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-56" />
      </div>
      <div className="grid max-w-5xl items-start gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4 rounded-lg bg-card p-card">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-16" />
          </div>
          <Skeleton className="h-11 w-56 rounded-md" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <SkeletonCard rows={2} />
      </div>
    </Loading>
  );
}
