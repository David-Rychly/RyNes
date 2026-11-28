import {
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "../../core/users/schema";

export const healthSlot = pgEnum("health_slot", ["breakfast", "lunch", "dinner"]);
export const healthPrep = pgEnum("health_prep", ["quick", "batch"]);
export const healthSex = pgEnum("health_sex", ["male", "female"]);
export const healthActivity = pgEnum("health_activity", ["sitting", "light", "active"]);

/** What can be planned. Removed dishes stay, so past days still show what was eaten. */
export const healthDishes = pgTable("health_dishes", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  slots: healthSlot().array().notNull(),
  kcal: integer().notNull(),
  proteinG: integer().notNull(),
  prep: healthPrep().notNull().default("quick"),
  portions: integer().notNull().default(1),
  notes: text().notNull().default(""),
  removedAt: timestamp({ withTimezone: true }),
  createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** The family's shared plan: one dish per day and meal. */
export const healthMeals = pgTable(
  "health_meals",
  {
    day: date({ mode: "string" }).notNull(),
    slot: healthSlot().notNull(),
    dishId: uuid()
      .notNull()
      .references(() => healthDishes.id, { onDelete: "cascade" }),
    updatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.day, t.slot] }), index().on(t.dishId)],
);

/** Private to the person: their numbers and daily target. */
export const healthProfiles = pgTable("health_profiles", {
  userId: uuid()
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  sex: healthSex().notNull(),
  birthYear: integer().notNull(),
  heightCm: integer().notNull(),
  activity: healthActivity().notNull(),
  targetKg: numeric({ precision: 5, scale: 1, mode: "number" }).notNull(),
  dailyKcal: integer().notNull(),
  /** 0 is Monday; null when there's no fast day. */
  fastDay: smallint(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** Private to the person: one weigh-in a day. */
export const healthWeights = pgTable(
  "health_weights",
  {
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date({ mode: "string" }).notNull(),
    kg: numeric({ precision: 5, scale: 1, mode: "number" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);
