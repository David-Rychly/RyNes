import type { TaskDifficulty, TaskImportance, TaskPerson, TaskStatus, TaskType } from "@repo/shared/tasks";

export const TYPE_LABEL: Record<TaskType, string> = {
  clean: "Clean",
  fix: "Fix",
  kitchen: "Kitchen",
  car: "Car",
  baby: "Baby",
  garden: "Garden",
  shopping: "Shopping",
  paperwork: "Paperwork",
  other: "Other",
};
export const TASK_TYPES = Object.keys(TYPE_LABEL) as TaskType[];

/** `w` is the weight the Smart picker gives it. */
export const IMPORTANCE: Record<TaskImportance, { label: string; w: number }> = {
  low: { label: "Low", w: 1 },
  medium: { label: "Medium", w: 2 },
  high: { label: "High", w: 3 },
};
/** Easy jobs weigh more: they're easier to start. */
export const DIFFICULTY: Record<TaskDifficulty, { label: string; w: number }> = {
  easy: { label: "Easy", w: 2 },
  medium: { label: "Medium", w: 1 },
  hard: { label: "Hard", w: 0 },
};
export const STATUS_LABEL: Record<TaskStatus, string> = { todo: "To do", doing: "In progress", done: "Done" };

/** "Any" for tasks anyone can do; "Someone else" for a removed account. */
export function assigneeName(assigneeId: string | null, people: TaskPerson[]) {
  if (assigneeId === null) return "Any";
  return people.find((p) => p.id === assigneeId)?.name ?? "Someone else";
}
