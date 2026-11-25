import { Loading, Skeleton, SkeletonRows } from "@repo/ui/components/skeleton";

/** Placeholder in the shape of the topic index: groups of topic rows. */
export function TopicIndexSkeleton() {
  return (
    <Loading label="Loading topics" className="flex flex-col gap-8 rounded-lg bg-card p-card">
      {[3, 2, 4].map((rows, i) => (
        <div key={i} className="flex flex-col gap-1">
          <Skeleton className="h-5 w-32" />
          <SkeletonRows rows={rows} />
        </div>
      ))}
    </Loading>
  );
}
