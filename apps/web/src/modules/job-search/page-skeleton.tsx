import type { ReactNode } from "react";
import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** The page header and the tabs while a job search page loads; the content's own skeleton goes under them. */
export function PageSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-8">
      <Loading label="Loading" className="flex items-center gap-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-40" />
      </Loading>
      <div className="flex flex-col gap-stack">
        <Skeleton className="h-11 w-80 max-w-full" />
        {children}
      </div>
    </div>
  );
}
