import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { removeWorkout } from "./actions/workouts";
import { fetchWorkout } from "./api";
import { WorkoutDetail, WorkoutDetailSkeleton } from "./components/workout-detail";
import { formatTime, formatWorkoutDay } from "./lib";
import { fitnessModule } from "./module";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Workout · Family App" };

const BACK = { href: "/fitness/workouts", label: "Workouts" };

// The id is only known per request, so the page is read inside Suspense. Only the person's own workouts are found.
async function Workout({ params }: Props) {
  const { id } = await params;
  const [user, workout] = await Promise.all([getCurrentUser(), fetchWorkout(id)]);
  if (!workout) notFound();
  const when = `${formatWorkoutDay(workout.startedAt)}, ${formatTime(workout.startedAt)}–${formatTime(workout.finishedAt)}`;

  return (
    <>
      <PageHeader module={fitnessModule} back={BACK} title={workout.name} description={when} />
      <WorkoutDetail workout={workout} remove={user.role === "guest" ? undefined : removeWorkout} />
    </>
  );
}

export default function WorkoutDetailPage({ params }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <CardBoundary label="Workout" title="Couldn't load the workout">
        <Suspense fallback={<WorkoutDetailSkeleton />}>
          <Workout params={params} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
