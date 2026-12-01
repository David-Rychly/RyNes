import { z } from "zod";
import { SetTarget } from "./templates";

// Workouts: what each person actually did, one row per set, so every exercise has its own history.

/** A set that was done. Same numbers as a planned set: which count depends on the exercise's `tracking`. */
export const DoneSet = SetTarget;
export type DoneSet = SetTarget;

export const WorkoutExerciseInput = z.object({
  exerciseId: z.string().min(1),
  /** Done back to back with the exercise above (a superset). */
  supersetWithPrevious: z.boolean().default(false),
  sets: z.array(DoneSet).min(1).max(50),
});
export type WorkoutExerciseInput = z.infer<typeof WorkoutExerciseInput>;

export const WorkoutInput = z.object({
  /** The template it started from; dropped when that template is gone or isn't the person's. */
  templateId: z.string().nullable(),
  name: z.string().trim().min(1).max(60),
  /** How it went, for next time. */
  note: z.string().trim().max(1000),
  startedAt: z.iso.datetime({ offset: true }),
  finishedAt: z.iso.datetime({ offset: true }),
  /** In the order they were done; only exercises with at least one set done. */
  exercises: z.array(WorkoutExerciseInput).min(1, "Do at least one set first.").max(40),
});
export type WorkoutInput = z.infer<typeof WorkoutInput>;

/** What the API answers after saving a workout. */
export const WorkoutSaved = z.object({ id: z.string() });

/** The sets of the last workout that had this exercise: the numbers to start from and to beat. */
export const LastSets = z.object({
  exerciseId: z.string(),
  finishedAt: z.string(),
  sets: z.array(DoneSet),
});
export type LastSets = z.infer<typeof LastSets>;
export const LastSetsList = z.array(LastSets);
