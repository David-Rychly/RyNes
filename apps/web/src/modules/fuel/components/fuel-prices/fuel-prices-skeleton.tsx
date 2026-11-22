import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** Same shape as FuelPrices while the prices load. */
export function FuelPricesSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Loading label="Loading fuel prices">
      <div className="flex flex-col gap-4 rounded-lg border bg-card p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-48" />
        </div>
        <div className="flex flex-col">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center justify-between gap-4 border-t py-3.5">
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-48 max-w-full" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}
