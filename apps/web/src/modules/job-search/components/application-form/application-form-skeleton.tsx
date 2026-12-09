import { Loading, Skeleton, SkeletonCard } from "@repo/ui/components/skeleton";

/** The timeline on the left, the details and contacts on the right. */
export function ApplicationFormSkeleton() {
  return (
    <Loading label="Loading the application" className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SkeletonCard rows={5} />
        <div className="flex flex-col gap-stack">
          <SkeletonCard rows={5} />
          <SkeletonCard rows={2} />
        </div>
      </div>
    </Loading>
  );
}
