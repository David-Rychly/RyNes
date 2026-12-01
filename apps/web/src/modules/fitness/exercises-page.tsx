import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { removeExercise, saveExercise } from "./actions/exercises";
import { fetchExercises } from "./api";
import { ExerciseListSkeleton } from "./components/exercise-list";
import { ExercisesBoard } from "./components/exercises-board";
import { fitnessModule } from "./module";

export const metadata = { title: "Exercises · Family App" };

// Not cached: every visit shows the latest list.
async function Exercises() {
  const [user, exercises] = await Promise.all([getCurrentUser(), fetchExercises()]);
  return (
    <ExercisesBoard
      exercises={exercises}
      canEdit={user.role !== "guest"}
      actions={{ save: saveExercise, remove: removeExercise }}
    />
  );
}

export default function ExercisesPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={fitnessModule}
        back
        title="Exercises"
        description="The family's list, by body part."
      />
      <CardBoundary label="Exercises" title="Couldn't load the exercises">
        <Suspense fallback={<ExerciseListSkeleton />}>
          <Exercises />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
