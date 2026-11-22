import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { TaskProgressSkeleton } from "./components/task-progress";
import { TasksBoardSkeleton } from "./components/tasks-board";

// Shown while the tasks page loads.
export default function TasksLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-48" />
      </Loading>
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-3">
        <TaskProgressSkeleton />
        <TasksBoardSkeleton />
      </div>
    </div>
  );
}
