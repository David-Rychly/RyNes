import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { todayKey } from "@/lib/days";
import { fetchApplications, fetchCvs } from "./api";
import { AddApplicationButton } from "./components/add-application-button";
import { ApplicationList, ApplicationListSkeleton } from "./components/application-list";
import { SectionNav } from "./components/section-nav";
import { jobSearchModule } from "./module";

export const metadata = { title: "Applications · Family App" };

// Not cached: every visit shows the latest list.
async function Applications() {
  await getCurrentUser();
  const [applications, cvs] = await Promise.all([fetchApplications(), fetchCvs()]);
  return <ApplicationList applications={applications} cvs={cvs} today={todayKey(new Date())} />;
}

export default function ApplicationsPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader module={jobSearchModule} title="Applications" description="Every job you applied for." />
      <div className="flex flex-col gap-stack">
        <SectionNav current="/job-search/applications" action={<AddApplicationButton />} />
        <CardBoundary label="Applications" title="Couldn't load your applications">
          <Suspense fallback={<ApplicationListSkeleton />}>
            <Applications />
          </Suspense>
        </CardBoundary>
      </div>
    </section>
  );
}
