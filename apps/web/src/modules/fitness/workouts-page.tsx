import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { fetchWorkouts } from "./api";
import { WorkoutHistory, WorkoutHistorySkeleton } from "./components/workout-history";
import { fitnessModule } from "./module";

type Props = { searchParams: Promise<{ before?: string | string[] }> };

export const metadata = { title: "Workouts · Family App" };

const BACK = { href: "/fitness", label: "Fitness" };

// `?before=` pages back through older workouts; it's only known per request, so it's read inside Suspense.
async function Workouts({ searchParams }: Props) {
  const { before } = await searchParams;
  const from = typeof before === "string" ? before : undefined;
  return <WorkoutHistory page={await fetchWorkouts(from)} older={Boolean(from)} />;
}

export default function WorkoutsPage({ searchParams }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={fitnessModule}
        back={BACK}
        title="Workouts"
        description="Everything you've trained, newest first."
      />
      <CardBoundary label="Workouts" title="Couldn't load your workouts">
        <Suspense fallback={<WorkoutHistorySkeleton />}>
          <Workouts searchParams={searchParams} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
