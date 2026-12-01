import { Loading, Skeleton } from "@repo/ui/components/skeleton";

/** The page header, the name card and a few exercises while a template loads. */
export function TemplateEditorSkeleton() {
  return (
    <Loading label="Loading the template" className="flex max-w-2xl flex-col gap-stack">
      <div className="flex items-center gap-4 pb-4">
        <Skeleton className="size-13 rounded-md" />
        <Skeleton className="h-9 w-48" />
      </div>
      <div className="flex flex-col gap-4 rounded-lg bg-card p-card">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-11 w-full rounded-md" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-11 w-full rounded-md" />
      </div>
      <Skeleton className="mt-2 h-7 w-32" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3 rounded-lg border bg-surface-side p-card">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-9 w-full rounded-md" />
        </div>
      ))}
    </Loading>
  );
}
