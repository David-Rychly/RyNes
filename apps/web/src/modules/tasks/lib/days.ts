import type { Task } from "@repo/shared/tasks";

// Deadlines and streak days are Prague days, whatever time zone the server or browser runs in.
const TIME_ZONE = "Europe/Prague";

// en-CA formats as YYYY-MM-DD.
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
/** Today in Prague, `YYYY-MM-DD`. */
export const todayKey = (now: Date) => dayKeyFormat.format(now);

// Day keys are read as UTC midnight, so the formats below use UTC to show the same day back.
const keyToDate = (key: string) => new Date(`${key}T00:00:00Z`);
const longDayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
});
const weekdayFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short" });

/** "Mon 24 Nov". */
export const formatDay = (key: string) => longDayFormat.format(keyToDate(key));
/** "Mon". */
export const formatWeekday = (key: string) => weekdayFormat.format(keyToDate(key));

/** Whole days from `today` to `key`; negative when it's past. */
export const daysUntil = (key: string, today: string) =>
  Math.round((keyToDate(key).getTime() - keyToDate(today).getTime()) / 86_400_000);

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
