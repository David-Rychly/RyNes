import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";
import { cn } from "@repo/ui/lib/utils";

/** While tasks load: header, then rows. */
export function TaskListSkeleton({ className }: { className?: string }) {
  return (
    <Loading label="Loading tasks" className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
        <Skeleton className="h-9 w-72 rounded-md" />
      </div>
      <div className="rounded-lg border bg-card px-card py-1">
        <SkeletonRows rows={5} />
      </div>
    </Loading>
  );
}
