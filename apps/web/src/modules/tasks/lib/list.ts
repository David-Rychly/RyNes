import type { Task } from "@repo/shared/tasks";
import { daysUntil } from "./days";
import { IMPORTANCE } from "./labels";

export type ListFilter = "open" | "done" | "all";

/** Open before done; open ones that can be done now first, then by deadline, then importance; done newest first. */
export function sortTasks(tasks: Task[], today: string): Task[] {
  const due = (t: Task) => (t.deadline ? daysUntil(t.deadline, today) : Infinity);
  return [...tasks].sort((a, b) => {
    const ad = a.status === "done";
    const bd = b.status === "done";
    if (ad !== bd) return ad ? 1 : -1;
    if (ad) return (b.completedAt ?? "").localeCompare(a.completedAt ?? "");
    if (a.canDoNow !== b.canDoNow) return a.canDoNow ? -1 : 1;
    if (due(a) !== due(b)) return due(a) - due(b);
    return IMPORTANCE[b.importance].w - IMPORTANCE[a.importance].w;
  });
}

export function matchesFilter(task: Task, filter: ListFilter) {
  return filter === "all" || (filter === "done") === (task.status === "done");
}

/** Open tasks with a deadline in the next 7 days, overdue ones included. */
export function dueThisWeek(tasks: Task[], today: string) {
  return tasks.filter((t) => t.status !== "done" && t.deadline && daysUntil(t.deadline, today) <= 6).length;
}
