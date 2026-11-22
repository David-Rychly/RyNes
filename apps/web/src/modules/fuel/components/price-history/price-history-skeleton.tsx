import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** Same shape as PriceHistory while it loads. */
export function PriceHistorySkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <Loading label="Loading price history">
      <div className="flex flex-col gap-stack rounded-lg bg-card p-card">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="flex flex-col">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center gap-6 border-t py-3">
              <Skeleton className="h-4 w-24" />
              <div className="flex flex-1 justify-end gap-6">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="hidden h-4 w-16 sm:block" />
                <Skeleton className="hidden h-4 w-16 sm:block" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}
