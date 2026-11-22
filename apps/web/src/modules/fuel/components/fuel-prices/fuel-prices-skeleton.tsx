import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** Same shape as FuelPrices while the prices load. */
export function FuelPricesSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Loading label="Loading fuel prices">
      <div className="flex flex-col gap-stack rounded-lg bg-card p-card">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-48" />
        </div>
        <div className="flex flex-col">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex items-center justify-between gap-4 border-t py-row">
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
