import type { Task } from "@repo/shared/tasks";
import { daysUntil, formatDay } from "@/lib/days";

export { daysUntil, formatDay, formatWeekday, todayKey } from "@/lib/days";

/** "45 min", "1 h 30 min". */
export function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export type DeadlineInfo = {
  days: number;
  label: string;
  tone: "destructive" | "warning" | "muted";
  /** Overdue or due within two days, and not done yet. */
  urgent: boolean;
};

export function deadlineInfo(task: Pick<Task, "deadline" | "status">, today: string): DeadlineInfo | null {
  if (!task.deadline) return null;
  const days = daysUntil(task.deadline, today);
  const label =
    days < 0
      ? `Overdue, ${formatDay(task.deadline)}`
      : days === 0
        ? "Due today"
        : days === 1
          ? "Due tomorrow"
          : days <= 6
            ? `Due in ${days} days`
            : `Due ${formatDay(task.deadline)}`;
  const done = task.status === "done";
  const tone = done ? "muted" : days < 0 ? "destructive" : days <= 2 ? "warning" : "muted";
  return { days, label, tone, urgent: !done && days <= 2 };
}
