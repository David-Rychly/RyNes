import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { SetTarget } from "@repo/shared/fitness";
import { users } from "../../core/users/schema";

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
    removedAt: timestamp({ withTimezone: true }),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.bodyPart), index().on(t.movement)],
);

/** Each person's workout plans. */
export const fitnessTemplates = pgTable(
  "fitness_templates",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text().notNull(),
    note: text().notNull().default(""),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId)],
);

/**
 * The exercises of a template, in order. Planned sets are one JSON list: they're only ever read and saved with
 * their exercise, while the sets actually done (for stats) get a row each in the workout tables.
 */
export const fitnessTemplateExercises = pgTable(
  "fitness_template_exercises",
  {
    id: uuid().primaryKey().defaultRandom(),
    templateId: uuid()
      .notNull()
      .references(() => fitnessTemplates.id, { onDelete: "cascade" }),
    // Exercises are only ever soft-removed, so a template keeps showing one that left the list.
    exerciseId: uuid()
      .notNull()
      .references(() => fitnessExercises.id),
    position: integer().notNull(),
    restSeconds: integer().notNull().default(90),
    sets: jsonb().$type<SetTarget[]>().notNull(),
  },
  (t) => [index().on(t.templateId, t.position)],
);
