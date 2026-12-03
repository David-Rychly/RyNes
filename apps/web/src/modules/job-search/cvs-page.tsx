import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { todayKey } from "@/lib/days";
import { createCvUpload, removeCv, saveCv } from "./actions/cvs";
import { fetchApplications, fetchCvs } from "./api";
import { CvVersions, CvVersionsSkeleton } from "./components/cv-versions";
import { SectionNav } from "./components/section-nav";
import { jobSearchModule } from "./module";

export const metadata = { title: "CV versions · Family App" };

const ACTIONS = { createUpload: createCvUpload, save: saveCv, remove: removeCv };

// Not cached: every visit shows the latest versions and how they did.
async function Versions() {
  await getCurrentUser();
  const [cvs, applications] = await Promise.all([fetchCvs(), fetchApplications()]);
  return <CvVersions cvs={cvs} applications={applications} today={todayKey(new Date())} actions={ACTIONS} />;
}

export default function CvsPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={jobSearchModule}
        title="CV versions"
        description="Upload each version once, then pick it when you log an application."
      />
      <div className="flex flex-col gap-stack">
        <SectionNav current="/job-search/cvs" />
        <CardBoundary label="CV versions" title="Couldn't load your CV versions">
          <Suspense fallback={<CvVersionsSkeleton />}>
            <Versions />
          </Suspense>
        </CardBoundary>
      </div>
    </section>
  );
}
