import { Loading, Skeleton } from "@repo/ui/components/skeleton";
import { DishListSkeleton } from "./components/dish-list";

// Shown while the dishes page loads.
export default function DishesLoading() {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-32" />
      </Loading>
      <DishListSkeleton />
    </div>
  );
}
