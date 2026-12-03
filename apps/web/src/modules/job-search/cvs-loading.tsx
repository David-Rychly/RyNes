import { CvVersionsSkeleton } from "./components/cv-versions";
import { PageSkeleton } from "./page-skeleton";

// Shown while the CV versions page loads.
export default function CvsLoading() {
  return (
    <PageSkeleton>
      <CvVersionsSkeleton />
    </PageSkeleton>
  );
}
