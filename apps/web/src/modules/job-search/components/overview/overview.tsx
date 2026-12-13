import type { Application, Cv } from "@repo/shared/job-search";
import { EmptyState } from "@repo/ui/components/empty-state";
import { AddApplicationButton } from "../add-application-button";
import { jobSearchModule } from "../../module";
import { byCv, bySource } from "../../lib";
import { BreakdownCard } from "./breakdown-card";
import { GlanceCard } from "./glance-card";
import { NewsCard } from "./news-card";
import { NudgesCard } from "./nudges-card";
import { StandingCard } from "./standing-card";

/** How the job search is going: the numbers, who needs a follow-up, the latest news and what works. */
export function Overview({
  applications,
  cvs,
  today,
}: {
  applications: Application[];
  cvs: Cv[];
  today: string;
}) {
  const sentApplications = applications.filter((a) => !a.isDraft);

  if (sentApplications.length === 0) {
    const Icon = jobSearchModule.icon;
    return (
      <EmptyState
        size="page"
        icon={<Icon />}
        title="No applications yet"
        description="Log each job you apply for, and this page shows who to follow up with and what gets replies."
        action={<AddApplicationButton />}
      />
    );
  }

  return (
    <div className="flex flex-col gap-stack">
      <GlanceCard applications={sentApplications} today={today} />
      <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <NudgesCard applications={sentApplications} today={today} />
        <NewsCard applications={sentApplications} today={today} />
      </div>
      <div className="grid grid-cols-1 items-start gap-stack md:grid-cols-2 lg:grid-cols-3">
        <StandingCard applications={sentApplications} today={today} />
        <BreakdownCard title="By source" rows={bySource(sentApplications)} />
        <BreakdownCard
          title="CV versions"
          rows={byCv(sentApplications, cvs)}
          empty="Upload your CV versions to see which one gets replies."
        />
      </div>
    </div>
  );
}
