import type {
  Task,
  TaskDifficulty,
  TaskImportance,
  TaskInput,
  TaskPerson,
  TaskStatus,
  TaskType,
} from "@repo/shared/tasks";

// Deadlines and streak days are Prague days, whatever time zone the server or browser runs in.
const TIME_ZONE = "Europe/Prague";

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

// ---- Days ----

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

// ---- Deadlines ----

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

// ---- Who ----

/** "Any" for tasks anyone can do; "Someone else" for a removed account. */
export function assigneeName(assigneeId: string | null, people: TaskPerson[]) {
  if (assigneeId === null) return "Any";
  return people.find((p) => p.id === assigneeId)?.name ?? "Someone else";
}

// ---- The picker ----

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

// ---- The list ----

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

// ---- The form ----

export const blankTask = (): TaskInput => ({
  title: "",
  description: "",
  type: "other",
  assigneeId: null,
  minutes: 30,
  importance: "medium",
  difficulty: "medium",
  deadline: null,
  status: "todo",
  canDoNow: true,
});

export const toInput = (t: Task): TaskInput => ({
  title: t.title,
  description: t.description,
  type: t.type,
  assigneeId: t.assigneeId,
  minutes: t.minutes,
  importance: t.importance,
  difficulty: t.difficulty,
  deadline: t.deadline,
  status: t.status,
  canDoNow: t.canDoNow,
});
