import { OverviewSkeleton } from "./components/overview";
import { PageSkeleton } from "./page-skeleton";

// Shown while the Job search overview loads.
export default function JobSearchLoading() {
  return (
    <PageSkeleton>
      <OverviewSkeleton />
    </PageSkeleton>
  );
}
