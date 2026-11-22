import type { Task, TaskInput } from "@repo/shared/tasks";

/** A task as it is stored: the form's fields plus who finished it and when. */
export type TaskValues = TaskInput & { completedAt: Date | null; completedBy: string | null };

/**
 * What happens to the completion log alongside a save: `add` records one finish, `remove` takes back the task's
 * finish (it was unticked), null leaves the log alone.
 */
export type CompletionChange = { add: { by: string; at: Date } } | "remove" | null;

/** Completions grouped by Prague day and by who finished them (null: their account was removed). */
export type DailyCompletions = { personId: string | null; day: string; count: number; minutes: number };

export interface TasksRepository {
  list(): Promise<Task[]>;
  find(id: string): Promise<Task | undefined>;
  create(values: TaskValues & { createdBy: string }, completion: CompletionChange): Promise<Task>;
  /** Undefined when there's no such task. */
  update(id: string, values: Partial<TaskValues>, completion: CompletionChange): Promise<Task | undefined>;
  /** False when there's no such task. Its completions stay. */
  remove(id: string): Promise<boolean>;
  dailyCompletions(): Promise<DailyCompletions[]>;
}
