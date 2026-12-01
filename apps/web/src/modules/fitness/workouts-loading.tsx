import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { WorkoutHistorySkeleton } from "./components/workout-history";

// Shown while the workout list loads.
export default function WorkoutsLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-40" />
      </Loading>
      <WorkoutHistorySkeleton />
    </div>
  );
}
