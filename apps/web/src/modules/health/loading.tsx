import { Loading, Skeleton, SkeletonCard } from "@repo/ui/components/skeleton";
import { MyHealthSkeleton } from "./components/my-health";

// Shown while the Health page loads.
export default function HealthLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-40" />
      </Loading>
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          <MyHealthSkeleton />
        </div>
        <SkeletonCard rows={3} />
      </div>
    </div>
  );
}
