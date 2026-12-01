import { z } from "zod";
import { Exercise } from "./exercises";
import { Measure } from "./progress";
import { DoneSet } from "./workouts";

// Each person's finished workouts, looked back on: the list, one workout, and one exercise over time.

/** A workout as lists show it. */
export const WorkoutSummary = z.object({
  id: z.string(),
  name: z.string(),
  startedAt: z.string(),
  finishedAt: z.string(),
  /** Exercise names, in the order they were done. */
  exercises: z.array(z.string()),
  /** Working sets, without warm-ups. */
  setCount: z.int(),
  /** kg × reps of the working sets. */
  volumeKg: z.number(),
  /** Bests beaten in it, across its exercises. */
  records: z.int(),
});
export type WorkoutSummary = z.infer<typeof WorkoutSummary>;

/** One page of workouts, newest first. `next` asks for the older ones; null at the first workout. */
export const WorkoutPage = z.object({
  workouts: z.array(WorkoutSummary),
  next: z.string().nullable(),
});
export type WorkoutPage = z.infer<typeof WorkoutPage>;

/** The Fitness page's look back: this week (from Monday, Prague time) and the last few workouts. */
export const WorkoutOverview = z.object({
  week: z.object({ workouts: z.int(), minutes: z.int(), volumeKg: z.number() }),
  recent: z.array(WorkoutSummary),
});
export type WorkoutOverview = z.infer<typeof WorkoutOverview>;

/** One exercise of a finished workout, with the bests it beat. */
export const DoneExercise = z.object({
  exercise: Exercise,
  /** Done back to back with the exercise above (a superset). */
  supersetWithPrevious: z.boolean(),
  sets: z.array(DoneSet),
  records: z.array(Measure),
});
export type DoneExercise = z.infer<typeof DoneExercise>;

export const WorkoutDetail = z.object({
  id: z.string(),
  name: z.string(),
  note: z.string(),
  startedAt: z.string(),
  finishedAt: z.string(),
  exercises: z.array(DoneExercise),
});
export type WorkoutDetail = z.infer<typeof WorkoutDetail>;

/** One time the person did an exercise. */
export const ExerciseSession = z.object({
  workoutId: z.string(),
  workoutName: z.string(),
  finishedAt: z.string(),
  sets: z.array(DoneSet),
});
export type ExerciseSession = z.infer<typeof ExerciseSession>;
/** Oldest first. */
export const ExerciseHistory = z.array(ExerciseSession);
