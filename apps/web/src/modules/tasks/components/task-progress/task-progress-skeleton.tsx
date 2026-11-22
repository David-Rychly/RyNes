import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** While the numbers load: the switch, then both cards. */
export function TaskProgressSkeleton() {
  return (
    <Loading label="Loading the streak" className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
        <Skeleton className="h-9 w-20 rounded-md" />
      </div>
      <div className="flex flex-col gap-4 rounded-lg border bg-card p-6">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-9 w-40" />
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="mx-auto size-8 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-3 w-52" />
      </div>
      <div className="flex flex-col gap-4 rounded-lg border bg-card p-6">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-1.5 w-full rounded-full" />
        <Skeleton className="h-3 w-44" />
      </div>
    </Loading>
  );
}
