import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "../../../core/db";
import type { WorkoutRepository } from "../repository";
import { fitnessWorkoutExercises, fitnessWorkoutSets, fitnessWorkouts } from "../schema";
import { workoutReads } from "./workout-reads";

const done = fitnessWorkoutExercises;

export const drizzleWorkoutRepository: WorkoutRepository = {
  ...workoutReads,

  create: (input, userId) =>
    getDb().transaction(async (tx) => {
      const { exercises, startedAt, finishedAt, ...rest } = input;
      const [workout] = await tx
        .insert(fitnessWorkouts)
        .values({
          ...rest,
          userId,
          startedAt: new Date(startedAt),
          finishedAt: new Date(finishedAt),
        })
        .returning({ id: fitnessWorkouts.id });
      const workoutId = workout!.id;
      const rows = await tx
        .insert(done)
        .values(
          exercises.map(({ exerciseId, supersetWithPrevious }, position) => ({
            workoutId,
            exerciseId,
            supersetWithPrevious,
            position,
          })),
        )
        .returning({ id: done.id, position: done.position });
      await tx.insert(fitnessWorkoutSets).values(
        rows.flatMap((row) =>
          exercises[row.position]!.sets.map((set, position) => ({
            ...set,
            workoutExerciseId: row.id,
            position,
          })),
        ),
      );
      return workoutId;
    }),

  async lastSets(userId) {
    const db = getDb();
    // Per exercise, the newest workout of this person that had it.
    const latest = await db
      .selectDistinctOn([done.exerciseId], {
        id: done.id,
        exerciseId: done.exerciseId,
        finishedAt: fitnessWorkouts.finishedAt,
      })
      .from(done)
      .innerJoin(fitnessWorkouts, eq(done.workoutId, fitnessWorkouts.id))
      .where(eq(fitnessWorkouts.userId, userId))
      .orderBy(done.exerciseId, desc(fitnessWorkouts.finishedAt), asc(done.position));
    if (latest.length === 0) return [];
    const sets = await db
      .select()
      .from(fitnessWorkoutSets)
      .where(
        inArray(
          fitnessWorkoutSets.workoutExerciseId,
          latest.map((l) => l.id),
        ),
      )
      .orderBy(asc(fitnessWorkoutSets.position));
    return latest.map((l) => ({
      exerciseId: l.exerciseId,
      finishedAt: l.finishedAt.toISOString(),
      sets: sets
        .filter((s) => s.workoutExerciseId === l.id)
        .map(({ warmup, kg, reps, seconds }) => ({ warmup, kg, reps, seconds })),
    }));
  },
};
