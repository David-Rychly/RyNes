import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { removeExercise, saveExercise } from "./actions/exercises";
import { fetchExerciseHistory, fetchExercises } from "./api";
import { ExerciseProgress } from "./components/exercise-progress";
import { EditExercise, ExerciseDetail, ExerciseDetailSkeleton } from "./components/exercise-detail";
import { movementsOf, variantsOf } from "./lib";
import { fitnessModule } from "./module";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Exercise · Family App" };

const BACK = { href: "/fitness/exercises", label: "Exercises" };

// The id is only known per request, so the page is read inside Suspense. The whole list is fetched: it also gives
// the other versions of the move and the movements for the form. The person's history of it comes alongside.
async function Exercise({ params }: Props) {
  const { id } = await params;
  const [user, exercises, sessions] = await Promise.all([
    getCurrentUser(),
    fetchExercises(),
    fetchExerciseHistory(id),
  ]);
  const exercise = exercises.find((e) => e.id === id);
  if (!exercise) notFound();
  const edit =
    user.role === "guest" ? undefined : (
      <EditExercise
        exercise={exercise}
        movements={movementsOf(exercises)}
        actions={{ save: saveExercise, remove: removeExercise }}
      />
    );

  return (
    <>
      <PageHeader
        module={fitnessModule}
        back={BACK}
        title={exercise.name}
        description={exercise.movement === exercise.name ? undefined : exercise.movement}
      />
      <ExerciseDetail
        exercise={exercise}
        variants={variantsOf(exercise, exercises)}
        progress={<ExerciseProgress sessions={sessions} tracking={exercise.tracking} />}
        actions={edit}
      />
    </>
  );
}

export default function ExercisePage({ params }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <CardBoundary label="Exercise" title="Couldn't load the exercise">
        <Suspense fallback={<ExerciseDetailSkeleton />}>
          <Exercise params={params} />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
