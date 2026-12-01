import type { WorkoutSummary } from "@repo/shared/fitness";
import { formatDay, todayKey } from "@/lib/days";

const TIME_ZONE = "Europe/Prague";
const number = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 });
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  month: "long",
  year: "numeric",
});

/** A number the Czech way: "1 420", "52,5". */
export const formatNumber = (value: number) => number.format(value);

/** Lifted weight: "1 420 kg", and tonnes from 10 t: "26,4 t". */
export const formatVolume = (kg: number) =>
  kg >= 10_000 ? `${formatNumber(Math.round(kg / 100) / 10)} t` : `${formatNumber(kg)} kg`;

/** "58 min", "1 h 04 min". */
export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}

/** "Thu 26 Nov", in Prague. */
export const formatWorkoutDay = (iso: string) => formatDay(todayKey(new Date(iso)));

/** "17:05", in Prague. */
export const formatTime = (iso: string) => timeFormat.format(new Date(iso));

/** Minutes from start to finish. */
export const minutesBetween = (startedAt: string, finishedAt: string) =>
  Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 60000));

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "Thu 26 Nov, 58 min, 16 sets". */
export const workoutLine = (w: WorkoutSummary) =>
  `${formatWorkoutDay(w.finishedAt)}, ${formatDuration(minutesBetween(w.startedAt, w.finishedAt))}, ${plural(w.setCount, "set")}`;

/** Workouts in months, newest first, as they come: "November 2026". */
export function byMonth(workouts: WorkoutSummary[]) {
  const months: { month: string; workouts: WorkoutSummary[] }[] = [];
  for (const w of workouts) {
    const month = monthFormat.format(new Date(w.finishedAt));
    const last = months.at(-1);
    if (last?.month === month) last.workouts.push(w);
    else months.push({ month, workouts: [w] });
  }
  return months;
}
