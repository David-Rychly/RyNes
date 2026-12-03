import { ApplicationListSkeleton } from "./components/application-list";
import { PageSkeleton } from "./page-skeleton";

// Shown while the applications list loads.
export default function ApplicationsLoading() {
  return (
    <PageSkeleton>
      <ApplicationListSkeleton />
    </PageSkeleton>
  );
}
