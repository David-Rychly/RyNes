import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { MealPlannerSkeleton } from "./components/meal-planner";

// Shown while the meal planner loads.
export default function PlannerLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-56" />
      </Loading>
      <MealPlannerSkeleton />
    </div>
  );
}
