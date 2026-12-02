import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { scheduleNotification } from "@/core/notifications/actions";
import { saveTemplate } from "./actions/templates";
import { saveWorkout } from "./actions/workouts";
import { fetchExercises, fetchLastSets, fetchTemplate } from "./api";
import { WorkoutLoader, WorkoutSkeleton } from "./components/workout";

type Props = { searchParams: Promise<{ template?: string | string[] }> };

export const metadata = { title: "Workout · Family App" };

// Everything a workout needs at the gym is fetched up front: the template, every exercise (to add or swap) and
// last time's sets for each. After that it runs on the phone without the network until it's saved.
async function Workout({ searchParams }: Props) {
  const [{ template: id }, user, exercises, last] = await Promise.all([
    searchParams,
    getCurrentUser(),
    fetchExercises(),
    fetchLastSets(),
  ]);
  if (user.role === "guest") notFound();
  const template = typeof id === "string" ? await fetchTemplate(id) : null;

  return (
    <WorkoutLoader
      userId={user.id}
      template={template}
      last={last}
      exercises={exercises}
      actions={{ save: saveWorkout, updateTemplate: saveTemplate, notify: scheduleNotification }}
    />
  );
}

export default function WorkoutPage({ searchParams }: Props) {
  return (
    <CardBoundary label="Workout" title="Couldn't open the workout">
      <Suspense fallback={<WorkoutSkeleton />}>
        <Workout searchParams={searchParams} />
      </Suspense>
    </CardBoundary>
  );
}
