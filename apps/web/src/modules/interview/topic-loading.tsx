import { Loading, Skeleton, SkeletonCard } from "@repo/ui/components/skeleton";
import { QuestionListSkeleton } from "./components/question-list";

// Shown while a topic page loads.
export default function TopicLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex flex-col gap-4">
        <Skeleton className="h-4 w-28" />
        <div className="flex items-center gap-4">
          <Skeleton className="size-13 rounded-md" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-4 w-80" />
          </div>
        </div>
      </Loading>
      <div className="grid max-w-6xl items-start gap-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
        <QuestionListSkeleton />
        <SkeletonCard rows={6} className="border bg-surface-side" />
      </div>
    </div>
  );
}
