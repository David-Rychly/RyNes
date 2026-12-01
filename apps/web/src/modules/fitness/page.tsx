import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { SubpageLinks } from "@/components/subpage-links";
import { getCurrentUser } from "@/core/auth/session";
import { copyTemplate } from "./actions/templates";
import { fetchOverview, fetchTemplates } from "./api";
import { Overview, OverviewSkeleton } from "./components/overview";
import { TemplatesCard, TemplatesCardSkeleton } from "./components/templates-card";
import { ResumeWorkout } from "./components/workout";
import { SUBPAGES } from "./constants";
import { fitnessModule } from "./module";

export const metadata = { title: `${fitnessModule.name} · Family App` };

// Not cached: a template saved a moment ago shows at once.
async function Templates() {
  const [user, templates] = await Promise.all([getCurrentUser(), fetchTemplates()]);
  return (
    <div className="flex flex-col gap-stack">
      <ResumeWorkout userId={user.id} />
      <TemplatesCard
        templates={templates}
        userId={user.id}
        copy={user.role === "guest" ? undefined : copyTemplate}
      />
    </div>
  );
}

async function Progress() {
  return <Overview overview={await fetchOverview()} />;
}

// The running workout (kept on the phone), the templates to start one from, then this week and the last workouts.
export default function FitnessPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={fitnessModule}
        title={fitnessModule.name}
        description="Your training, set by set."
      />
      <CardBoundary label="Templates" title="Couldn't load the templates">
        <Suspense fallback={<TemplatesCardSkeleton />}>
          <Templates />
        </Suspense>
      </CardBoundary>
      <CardBoundary label="Your workouts" title="Couldn't load your workouts">
        <Suspense fallback={<OverviewSkeleton />}>
          <Progress />
        </Suspense>
      </CardBoundary>
      <SubpageLinks label="Fitness pages" links={SUBPAGES} />
    </section>
  );
}
