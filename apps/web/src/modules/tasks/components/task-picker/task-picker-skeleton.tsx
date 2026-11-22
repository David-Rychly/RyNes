import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** While tasks load: heading, filter rows, the suggestion box and the button. */
export function TaskPickerSkeleton({ className }: { className?: string }) {
  return (
    <Loading label="Loading the picker" className={className}>
      <div className="flex h-full flex-col gap-5 rounded-lg border bg-card p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-56" />
        </div>
        <div className="flex flex-wrap gap-6">
          <Skeleton className="h-14 w-40" />
          <Skeleton className="h-14 w-52" />
          <Skeleton className="h-14 w-56" />
        </div>
        <Skeleton className="h-40 w-full rounded-md" />
        <Skeleton className="h-11 w-36 rounded-md" />
      </div>
    </Loading>
  );
}
