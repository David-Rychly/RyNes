import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { SetTarget } from "@repo/shared/fitness";
import { users } from "../../../core/users/schema";
import { fitnessExercises } from "./exercises";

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
    /** Done back to back with the exercise above (a superset). */
    supersetWithPrevious: boolean().notNull().default(false),
    sets: jsonb().$type<SetTarget[]>().notNull(),
  },
  (t) => [index().on(t.templateId, t.position)],
);
