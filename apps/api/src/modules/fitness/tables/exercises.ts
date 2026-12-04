import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "../../../core/users/schema";

export const fitnessBodyPart = pgEnum("fitness_body_part", [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "core",
  "glutes",
  "quads",
  "hamstrings",
  "calves",
  "fullBody",
  "cardio",
]);
export const fitnessEquipment = pgEnum("fitness_equipment", [
  "machine",
  "cable",
  "barbell",
  "dumbbell",
  "kettlebell",
  "bodyweight",
  "trx",
  "band",
  "other",
]);
export const fitnessTracking = pgEnum("fitness_tracking", ["weight", "bodyweight", "time"]);

/** The family's shared exercise list. Removed exercises stay, so past workouts keep their names. */
export const fitnessExercises = pgTable(
  "fitness_exercises",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    description: text().notNull().default(""),
    bodyPart: fitnessBodyPart().notNull(),
    alsoWorks: fitnessBodyPart().array().notNull().default([]),
    equipment: fitnessEquipment().notNull(),
    tracking: fitnessTracking().notNull().default("weight"),
    /** Exercises with the same movement are one move with different equipment. */
    movement: text().notNull(),
    videoUrl: text(),
    imageUrl: text(),
    /** A Workout Guide drawing slug. */
    guide: text(),
    removedAt: timestamp({ withTimezone: true }),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.bodyPart), index().on(t.movement)],
);
