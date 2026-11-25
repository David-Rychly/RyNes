import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { cn } from "@repo/ui/lib/utils";

const WIDTHS = ["w-3/4", "w-1/2", "w-2/3", "w-5/12", "w-3/5", "w-1/2", "w-2/3"];

/** Placeholder in the shape of the question list: a header and folded question rows. */
export function QuestionListSkeleton({ rows = 7 }: { rows?: number }) {
  return (
    <Loading label="Loading questions" className="flex flex-col gap-stack rounded-lg bg-card p-card">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
      <div className="flex flex-col">
        {WIDTHS.slice(0, rows).map((width, i) => (
          <div key={i} className="flex items-center gap-3 border-t py-row first:border-t-0">
            <Skeleton className="size-4" />
            <Skeleton className={cn("h-4", width)} />
          </div>
        ))}
      </div>
    </Loading>
  );
}
