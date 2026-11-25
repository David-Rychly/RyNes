import { Loading, Skeleton, SkeletonCard } from "@repo/ui/components/skeleton";
import { TopicIndexSkeleton } from "./components/topic-index";

// Shown while the interview index loads.
export default function InterviewLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
      </Loading>
      <div className="grid max-w-6xl items-start gap-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <TopicIndexSkeleton />
        <SkeletonCard rows={5} className="border bg-surface-side" />
      </div>
    </div>
  );
}
