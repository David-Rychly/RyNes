import { z } from "zod";
import { DayKey } from "./days";

// Home tasks: chores and jobs around the house, who can do them, and the streak of days with something finished.

export const TaskType = z.enum([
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
export type TaskType = z.infer<typeof TaskType>;

export const TaskImportance = z.enum(["low", "medium", "high"]);
export type TaskImportance = z.infer<typeof TaskImportance>;

export const TaskDifficulty = z.enum(["easy", "medium", "hard"]);
export type TaskDifficulty = z.infer<typeof TaskDifficulty>;

export const TaskStatus = z.enum(["todo", "doing", "done"]);
export type TaskStatus = z.infer<typeof TaskStatus>;

export const Task = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  type: TaskType,
  /** The one person who can do it; null when anyone can. */
  assigneeId: z.string().nullable(),
  minutes: z.number().int(),
  importance: TaskImportance,
  difficulty: TaskDifficulty,
  deadline: DayKey.nullable(),
  status: TaskStatus,
  /** False for tasks waiting on something (spring, a delivery): listed, never picked. */
  canDoNow: z.boolean(),
  /** ISO timestamp, set while the task is done. */
  completedAt: z.string().nullable(),
  completedById: z.string().nullable(),
  createdAt: z.string(),
});
export type Task = z.infer<typeof Task>;

export const TaskList = z.array(Task);

/** What the add and edit form sends. */
export const TaskInput = z.object({
  title: z.string().trim().min(1, "Give the task a name.").max(120, "Keep the title under 120 characters."),
  description: z.string().trim().max(1000, "Keep the description under 1000 characters."),
  type: TaskType,
  assigneeId: z.string().nullable(),
  minutes: z
    .number({ error: "Add a time estimate in minutes." })
    .int("Use whole minutes.")
    .min(5, "Allow at least 5 minutes.")
    .max(24 * 60, "Keep it under a day."),
  importance: TaskImportance,
  difficulty: TaskDifficulty,
  deadline: DayKey.nullable(),
  status: TaskStatus,
  canDoNow: z.boolean(),
});
export type TaskInput = z.infer<typeof TaskInput>;

export const SetTaskStatus = z.object({ status: TaskStatus });
export type SetTaskStatus = z.infer<typeof SetTaskStatus>;

/** After a status change: the task, and the household streak when this was the first task finished today. */
export const TaskStatusResult = z.object({
  task: Task,
  /** Set only when this completion started today for the household. */
  streakKept: z.number().int().nullable(),
});
export type TaskStatusResult = z.infer<typeof TaskStatusResult>;

/** Someone tasks can be given to: every family account (not guests). */
export const TaskPerson = z.object({ id: z.string(), name: z.string() });
export type TaskPerson = z.infer<typeof TaskPerson>;

export const TaskPersonList = z.array(TaskPerson);

/** Streak and last-7-days numbers, for the household or one person. */
export const StreakStats = z.object({
  /** Days in a row with at least one task finished, up to today (or yesterday, while today is still open). */
  streak: z.number().int(),
  doneToday: z.boolean(),
  /** The last 7 days, oldest first, ending today. */
  days: z.array(z.object({ day: DayKey, done: z.number().int() })),
  weekDone: z.number().int(),
  weekGoal: z.number().int(),
  weekMinutes: z.number().int(),
});
export type StreakStats = z.infer<typeof StreakStats>;

export const TaskStats = z.object({
  household: StreakStats,
  /** Keyed by person id. Everyone from the people list is here, even with nothing done. */
  byPerson: z.record(z.string(), StreakStats),
});
export type TaskStats = z.infer<typeof TaskStats>;
