import { Loading, SkeletonCard } from "@repo/ui/components/skeleton";

/** The templates card while the list loads. */
export function TemplatesCardSkeleton() {
  return (
    <Loading label="Loading templates" className="flex max-w-2xl flex-col gap-stack">
      <SkeletonCard rows={3} />
    </Loading>
  );
}
