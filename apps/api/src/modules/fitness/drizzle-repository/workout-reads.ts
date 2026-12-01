import { and, asc, desc, eq, gte, lt, type SQL } from "drizzle-orm";
import { getDb } from "../../../core/db";
import type { DoneRow, WorkoutRow, WorkoutRepository } from "../repository";
import { fitnessWorkoutExercises, fitnessWorkoutSets, fitnessWorkouts } from "../schema";
import { isUuid } from "./uuid";

const done = fitnessWorkoutExercises;
const sets = fitnessWorkoutSets;
const workouts = fitnessWorkouts;

const toRow = ({
  createdAt: _,
  templateId: __,
  ...w
}: typeof workouts.$inferSelect): WorkoutRow => ({
  ...w,
  startedAt: w.startedAt.toISOString(),
  finishedAt: w.finishedAt.toISOString(),
});

// Reading back finished workouts. Progress is worked out from every set the person has done, which stays small
// for a family: a few years of training is some thousands of rows.
export const workoutReads: Pick<WorkoutRepository, "list" | "find" | "done" | "remove"> = {
  async list(userId, { before, after, limit }) {
    const where: SQL[] = [eq(workouts.userId, userId)];
    if (before) where.push(lt(workouts.finishedAt, new Date(before)));
    if (after) where.push(gte(workouts.finishedAt, new Date(after)));
    const rows = await getDb()
      .select()
      .from(workouts)
      .where(and(...where))
      .orderBy(desc(workouts.finishedAt))
      .limit(limit);
    return rows.map(toRow);
  },

  async find(id) {
    if (!isUuid(id)) return undefined;
    const [row] = await getDb().select().from(workouts).where(eq(workouts.id, id));
    return row && toRow(row);
  },

  async done(userId, exerciseId) {
    if (exerciseId !== undefined && !isUuid(exerciseId)) return [];
    const where = [eq(workouts.userId, userId)];
    if (exerciseId) where.push(eq(done.exerciseId, exerciseId));
    const rows = await getDb()
      .select({
        doneId: done.id,
        workoutId: workouts.id,
        workoutName: workouts.name,
        finishedAt: workouts.finishedAt,
        exerciseId: done.exerciseId,
        supersetWithPrevious: done.supersetWithPrevious,
        warmup: sets.warmup,
        kg: sets.kg,
        reps: sets.reps,
        seconds: sets.seconds,
      })
      .from(sets)
      .innerJoin(done, eq(sets.workoutExerciseId, done.id))
      .innerJoin(workouts, eq(done.workoutId, workouts.id))
      .where(and(...where))
      .orderBy(asc(workouts.finishedAt), asc(done.position), asc(sets.position));
    // One row per set; consecutive rows of the same done exercise become one entry.
    const byDone = new Map<string, DoneRow>();
    for (const { doneId, finishedAt, warmup, kg, reps, seconds, ...r } of rows) {
      let entry = byDone.get(doneId);
      if (!entry) {
        entry = { ...r, finishedAt: finishedAt.toISOString(), sets: [] };
        byDone.set(doneId, entry);
      }
      entry.sets.push({ warmup, kg, reps, seconds });
    }
    return [...byDone.values()];
  },

  async remove(id) {
    if (!isUuid(id)) return false;
    const removed = await getDb()
      .delete(workouts)
      .where(eq(workouts.id, id))
      .returning({ id: workouts.id });
    return removed.length > 0;
  },
};
