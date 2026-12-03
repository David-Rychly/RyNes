import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** Holds the user menu's place while the session is read. */
export function UserMenuSkeleton() {
  return (
    <Loading label="Loading your account">
      <div className="flex h-8 items-center gap-2 px-1.5">
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="h-3.5 w-20" />
      </div>
    </Loading>
  );
}
