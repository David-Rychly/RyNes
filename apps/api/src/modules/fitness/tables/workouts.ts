import {
  boolean,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "../../../core/users/schema";
import { fitnessExercises } from "./exercises";
import { fitnessTemplates } from "./templates";

/** One finished workout of one person. */
export const fitnessWorkouts = pgTable(
  "fitness_workouts",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    templateId: uuid().references(() => fitnessTemplates.id, { onDelete: "set null" }),
    name: text().notNull(),
    note: text().notNull().default(""),
    startedAt: timestamp({ withTimezone: true }).notNull(),
    finishedAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId, t.finishedAt)],
);

/** The exercises of a workout, in the order they were done. */
export const fitnessWorkoutExercises = pgTable(
  "fitness_workout_exercises",
  {
    id: uuid().primaryKey().defaultRandom(),
    workoutId: uuid()
      .notNull()
      .references(() => fitnessWorkouts.id, { onDelete: "cascade" }),
    exerciseId: uuid()
      .notNull()
      .references(() => fitnessExercises.id),
    position: integer().notNull(),
    /** Done back to back with the exercise above (a superset). */
    supersetWithPrevious: boolean().notNull().default(false),
  },
  (t) => [index().on(t.workoutId, t.position), index().on(t.exerciseId)],
);

/** Every set done, one row each, for history and progress per exercise. */
export const fitnessWorkoutSets = pgTable(
  "fitness_workout_sets",
  {
    id: uuid().primaryKey().defaultRandom(),
    workoutExerciseId: uuid()
      .notNull()
      .references(() => fitnessWorkoutExercises.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    warmup: boolean().notNull().default(false),
    /** Per hand for dumbbells and kettlebells; extra kg for bodyweight and timed sets. */
    kg: doublePrecision(),
    reps: integer(),
    seconds: integer(),
  },
  (t) => [index().on(t.workoutExerciseId, t.position)],
);
