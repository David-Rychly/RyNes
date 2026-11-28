import type { StreakStats } from "@repo/shared/tasks";
import { addDays, todayKey } from "../../core/days";
import type { DailyCompletions } from "./repository";

export { addDays, todayKey };

/** One task a day. */
export const WEEK_GOAL = 7;

/**
 * Streak and last-7-days numbers from completions grouped by day. With `personId`, only that person's
 * completions count; without it, everyone's (the household).
 */
export function computeStats(rows: DailyCompletions[], today: string, personId?: string): StreakStats {
  const byDay = new Map<string, { count: number; minutes: number }>();
  for (const row of rows) {
    if (personId !== undefined && row.personId !== personId) continue;
    const day = byDay.get(row.day) ?? { count: 0, minutes: 0 };
    day.count += row.count;
    day.minutes += row.minutes;
    byDay.set(row.day, day);
  }
  const doneOn = (key: string) => byDay.get(key)?.count ?? 0;

  // Today still counts until midnight, so an empty today doesn't break the streak: count from yesterday.
  const doneToday = doneOn(today) > 0;
  let streak = 0;
  for (let key = doneToday ? today : addDays(today, -1); doneOn(key) > 0; key = addDays(key, -1)) streak++;

  const days = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, done: doneOn(day) };
  });

  return {
    streak,
    doneToday,
    days,
    weekDone: days.reduce((sum, d) => sum + d.done, 0),
    weekGoal: WEEK_GOAL,
    weekMinutes: days.reduce((sum, d) => sum + (byDay.get(d.day)?.minutes ?? 0), 0),
  };
}
