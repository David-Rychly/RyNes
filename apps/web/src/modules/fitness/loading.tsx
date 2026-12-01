import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { OverviewSkeleton } from "./components/overview";
import { TemplatesCardSkeleton } from "./components/templates-card";

// Shown while the Fitness page loads.
export default function FitnessLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-40" />
      </Loading>
      <TemplatesCardSkeleton />
      <OverviewSkeleton />
      <Skeleton className="h-20 w-full max-w-sm rounded-lg" />
    </div>
  );
}
