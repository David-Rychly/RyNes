import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { ExerciseListSkeleton } from "./components/exercise-list";

// Shown while the exercises page loads.
export default function ExercisesLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-40" />
      </Loading>
      <ExerciseListSkeleton />
    </div>
  );
}
