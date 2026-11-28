import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";
import { cn } from "@repo/ui/lib/utils";

/** The week switch and the day cards while the plan loads. */
export function MealPlannerSkeleton() {
  return (
    <Loading label="Loading the meal plan" className="flex flex-col gap-stack">
      <Skeleton className="h-11 w-52 rounded-lg" />
      <div className="grid grid-cols-1 gap-stack md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className={cn(
              "flex flex-col gap-stack rounded-lg p-card",
              i === 0 ? "bg-card" : "border bg-surface-side",
            )}
          >
            <Skeleton className="h-5 w-28" />
            <SkeletonRows rows={3} />
          </div>
        ))}
      </div>
    </Loading>
  );
}
