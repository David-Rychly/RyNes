import { z } from "zod";
import type { Tracking } from "./exercises";
import type { SetTarget } from "./templates";

// How progress is measured from the sets done, the same in the API (records) and the web (charts). Warm-ups
// never count.

/** What a record or a chart measures. */
export const Measure = z.enum(["estMax", "topKg", "volume", "reps", "totalReps", "seconds"]);
export type Measure = z.infer<typeof Measure>;

/** The measures that matter for each way of tracking, most telling first. */
export const MEASURES: Record<Tracking, Measure[]> = {
  weight: ["estMax", "topKg", "volume", "reps"],
  bodyweight: ["reps", "totalReps", "topKg"],
  time: ["seconds", "topKg"],
};

/** The weight you could lift once, guessed from a set (Epley), to 0,1 kg. */
export const estimatedMax = (kg: number, reps: number) =>
  reps <= 1 ? kg : Math.round(kg * (1 + reps / 30) * 10) / 10;

export const workingSets = <T extends { warmup: boolean }>(sets: T[]) =>
  sets.filter((s) => !s.warmup);

/** kg × reps of the working sets, rounded. Dumbbell weight counts per hand, as it was entered. */
export const volumeKg = (sets: SetTarget[]) =>
  Math.round(workingSets(sets).reduce((sum, s) => sum + (s.kg ?? 0) * (s.reps ?? 0), 0));

/** A measure of one set, and the number that breaks a tie (more reps at the same weight). */
const perSet: Partial<Record<Measure, (s: SetTarget) => [number | null, number]>> = {
  estMax: (s) => [s.kg && s.reps ? estimatedMax(s.kg, s.reps) : null, s.reps ?? 0],
  topKg: (s) => [s.kg || null, s.reps ?? s.seconds ?? 0],
  reps: (s) => [s.reps, s.kg ?? 0],
  seconds: (s) => [s.seconds, s.kg ?? 0],
};

export type SessionBest = { value: number; set: SetTarget | null };

/** The best one session did by a measure, with the set that did it; null when nothing counts (no weight, say). */
export function sessionBest(sets: SetTarget[], measure: Measure): SessionBest | null {
  const working = workingSets(sets);
  if (measure === "volume" || measure === "totalReps") {
    const value =
      measure === "volume" ? volumeKg(working) : working.reduce((n, s) => n + (s.reps ?? 0), 0);
    return value > 0 ? { value, set: null } : null;
  }
  let best: (SessionBest & { tie: number }) | null = null;
  for (const set of working) {
    const [value, tie] = perSet[measure]!(set);
    if (!value || value <= 0) continue;
    if (!best || value > best.value || (value === best.value && tie > best.tie)) {
      best = { value, set, tie };
    }
  }
  return best && { value: best.value, set: best.set };
}

/**
 * For sessions of one exercise, oldest first, the measures each one beat everything before it on. A first time
 * isn't a record: there was nothing to beat.
 */
export function newRecords(sessions: SetTarget[][], tracking: Tracking): Measure[][] {
  const best = new Map<Measure, number>();
  return sessions.map((sets) =>
    MEASURES[tracking].filter((m) => {
      const value = sessionBest(sets, m)?.value;
      if (value === undefined) return false;
      const before = best.get(m);
      if (before === undefined || value > before) best.set(m, value);
      return before !== undefined && value > before;
    }),
  );
}
