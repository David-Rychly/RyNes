// Days in the app are Prague days, whatever time zone the server or browser runs in.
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

/** The day `n` days after `key` (negative goes back). */
export const addDays = (key: string, n: number) =>
  new Date(keyToDate(key).getTime() + n * 86_400_000).toISOString().slice(0, 10);
