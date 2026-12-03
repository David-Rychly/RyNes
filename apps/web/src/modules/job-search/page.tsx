import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { todayKey } from "@/lib/days";
import { fetchApplications, fetchCvs } from "./api";
import { AddApplicationButton } from "./components/add-application-button";
import { Overview, OverviewSkeleton } from "./components/overview";
import { SectionNav } from "./components/section-nav";
import { jobSearchModule } from "./module";

export const metadata = { title: `${jobSearchModule.name} · Family App` };

// Not cached: the numbers depend on today. Saving anything refreshes them.
async function JobSearchOverview() {
  // Reading the session first: the date may only be read once the request is being rendered.
  await getCurrentUser();
  const [applications, cvs] = await Promise.all([fetchApplications(), fetchCvs()]);
  return <Overview applications={applications} cvs={cvs} today={todayKey(new Date())} />;
}

export default function JobSearchPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader module={jobSearchModule} title={jobSearchModule.name} />
      <div className="flex flex-col gap-stack">
        <SectionNav current={jobSearchModule.href} action={<AddApplicationButton />} />
        <CardBoundary label="Job search" title="Couldn't load your job search">
          <Suspense fallback={<OverviewSkeleton />}>
            <JobSearchOverview />
          </Suspense>
        </CardBoundary>
      </div>
    </section>
  );
}
