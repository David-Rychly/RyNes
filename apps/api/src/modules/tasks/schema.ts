import { boolean, date, index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "../../core/users/schema";

// Column names come from the keys via `casing: "snake_case"` (assigneeId -> assignee_id).

export const tasksType = pgEnum("tasks_type", [
  "clean",
  "fix",
  "kitchen",
  "car",
  "baby",
  "garden",
  "shopping",
  "paperwork",
  "other",
]);
export const tasksImportance = pgEnum("tasks_importance", ["low", "medium", "high"]);
export const tasksDifficulty = pgEnum("tasks_difficulty", ["easy", "medium", "hard"]);
export const tasksStatus = pgEnum("tasks_status", ["todo", "doing", "done"]);

/** Every task on the list. Deleting one removes it here; its completions stay in tasks_completions. */
export const tasksItems = pgTable("tasks_items", {
  id: uuid().primaryKey().defaultRandom(),
  title: text().notNull(),
  description: text().notNull().default(""),
  type: tasksType().notNull().default("other"),
  /** Null: anyone can do it. */
  assigneeId: uuid().references(() => users.id, { onDelete: "set null" }),
  minutes: integer().notNull(),
  importance: tasksImportance().notNull().default("medium"),
  difficulty: tasksDifficulty().notNull().default("medium"),
  /** A calendar day in Prague. */
  deadline: date({ mode: "string" }),
  status: tasksStatus().notNull().default("todo"),
  canDoNow: boolean().notNull().default(true),
  completedAt: timestamp({ withTimezone: true }),
  completedBy: uuid().references(() => users.id, { onDelete: "set null" }),
  createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/**
 * One row each time a task is finished. The streak and the weekly numbers are counted from here, so they survive
 * deleting the task (task_id becomes null; title, type and minutes are copied). Unticking a task removes its row.
 */
export const tasksCompletions = pgTable(
  "tasks_completions",
  {
    id: uuid().primaryKey().defaultRandom(),
    taskId: uuid().references(() => tasksItems.id, { onDelete: "set null" }),
    title: text().notNull(),
    type: tasksType().notNull(),
    minutes: integer().notNull(),
    completedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    completedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.taskId), index().on(t.completedAt)],
);
