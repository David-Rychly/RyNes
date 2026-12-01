import {
  newRecords,
  volumeKg,
  workingSets,
  type Exercise,
  type Measure,
  type WorkoutSummary,
} from "@repo/shared/fitness";
import type { DoneRow, WorkoutRow } from "../repository";

/** The records each done exercise set, in the same order as `done` (oldest first). */
export function recordsOf(done: DoneRow[], exercises: Map<string, Exercise>): Measure[][] {
  const byExercise = new Map<string, number[]>();
  done.forEach((d, i) =>
    byExercise.set(d.exerciseId, [...(byExercise.get(d.exerciseId) ?? []), i]),
  );
  const records: Measure[][] = done.map(() => []);
  for (const [exerciseId, indexes] of byExercise) {
    const tracking = exercises.get(exerciseId)?.tracking ?? "weight";
    const found = newRecords(
      indexes.map((i) => done[i]!.sets),
      tracking,
    );
    indexes.forEach((i, n) => (records[i] = found[n]!));
  }
  return records;
}

/** Workouts as lists show them, from everything the person has done. */
export function summarize(
  rows: WorkoutRow[],
  done: DoneRow[],
  exercises: Map<string, Exercise>,
): WorkoutSummary[] {
  const records = recordsOf(done, exercises);
  return rows.map(({ id, name, startedAt, finishedAt }) => {
    const mine = done.flatMap((d, i) =>
      d.workoutId === id ? [{ ...d, records: records[i]! }] : [],
    );
    const sets = mine.flatMap((d) => d.sets);
    return {
      id,
      name,
      startedAt,
      finishedAt,
      exercises: mine.map((d) => exercises.get(d.exerciseId)?.name ?? "Exercise"),
      setCount: workingSets(sets).length,
      volumeKg: volumeKg(sets),
      records: mine.reduce((n, d) => n + d.records.length, 0),
    };
  });
}

/** Minutes from start to finish. */
export const minutesOf = (w: WorkoutRow) =>
  Math.max(0, Math.round((Date.parse(w.finishedAt) - Date.parse(w.startedAt)) / 60000));
