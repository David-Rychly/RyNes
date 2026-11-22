import type { Task, TaskPerson, TaskType } from "@repo/shared/tasks";
import { deadlineInfo, formatMinutes } from "./days";
import { assigneeName, DIFFICULTY, IMPORTANCE, TYPE_LABEL } from "./labels";

export type PickMode = "smart" | "random";

export type PickFilters = {
  /** "anyone", or a person's id: their tasks plus the ones anyone can do. */
  who: string;
  /** Most minutes the task may take; 0 for any time. */
  maxMinutes: number;
  type: TaskType | "any";
};

export const ANY_FILTERS: PickFilters = { who: "anyone", maxMinutes: 0, type: "any" };

/** Tasks the picker may choose: not done, can be done now, and matching the filters. */
export function candidates(tasks: Task[], filters: PickFilters): Task[] {
  return tasks.filter((t) => {
    if (!t.canDoNow || t.status === "done") return false;
    if (filters.who !== "anyone" && t.assigneeId !== null && t.assigneeId !== filters.who) return false;
    if (filters.maxMinutes && t.minutes > filters.maxMinutes) return false;
    if (filters.type !== "any" && t.type !== filters.type) return false;
    return true;
  });
}

/** How likely Smart is to pick a task: important, due soon, easy to start, already started. */
export function smartWeight(task: Task, today: string): number {
  const dl = deadlineInfo(task, today);
  let urgency = 0;
  if (dl) urgency = dl.days < 0 ? 8 : dl.days <= 1 ? 6 : dl.days <= 3 ? 4 : dl.days <= 7 ? 2 : 1;
  return (
    IMPORTANCE[task.importance].w * 3 +
    DIFFICULTY[task.difficulty].w * 1.5 +
    urgency +
    (task.status === "doing" ? 2 : 0)
  );
}

/**
 * One task from `list`, never `currentId` again while there's another choice. Smart draws by weight, Random
 * evenly. Null when the list is empty.
 */
export function pickTask(
  list: Task[],
  mode: PickMode,
  currentId: string | null,
  today: string,
  random: () => number = Math.random,
): Task | null {
  if (list.length === 0) return null;
  const pool = list.length > 1 ? list.filter((t) => t.id !== currentId) : list;
  if (mode === "random") return pool[Math.floor(random() * pool.length)]!;
  const weights = pool.map((t) => smartWeight(t, today));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]!;
    if (r <= 0) return pool[i]!;
  }
  return pool[pool.length - 1]!;
}

/** Short reasons shown with a suggestion. */
export function pickReasons(task: Task, mode: PickMode, today: string, people: TaskPerson[]): string[] {
  const reasons: string[] = [];
  if (mode === "random") reasons.push("Pure luck");
  const dl = deadlineInfo(task, today);
  if (dl && dl.days <= 7) reasons.push(dl.label);
  if (task.importance === "high") reasons.push("High importance");
  if (task.difficulty === "easy") reasons.push("Easy one");
  reasons.push(TYPE_LABEL[task.type]);
  reasons.push(formatMinutes(task.minutes));
  reasons.push(assigneeName(task.assigneeId, people));
  if (task.status === "doing") reasons.push("Already started");
  return reasons;
}
