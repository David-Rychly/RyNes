import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { SubpageLinks } from "@/components/subpage-links";
import { getCurrentUser } from "@/core/auth/session";
import { copyTemplate } from "./actions/templates";
import { fetchTemplates } from "./api";
import { TemplatesCard, TemplatesCardSkeleton } from "./components/templates-card";
import { SUBPAGES } from "./constants";
import { fitnessModule } from "./module";

export const metadata = { title: `${fitnessModule.name} · Family App` };

// Not cached: a template saved a moment ago shows at once.
async function Templates() {
  const [user, templates] = await Promise.all([getCurrentUser(), fetchTemplates()]);
  return (
    <TemplatesCard
      templates={templates}
      userId={user.id}
      copy={user.role === "guest" ? undefined : copyTemplate}
    />
  );
}

// Workouts join the templates here once they're built.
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
      <SubpageLinks label="Fitness pages" links={SUBPAGES} />
    </section>
  );
}
