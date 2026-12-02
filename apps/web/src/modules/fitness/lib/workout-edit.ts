import type { Exercise } from "@repo/shared/fitness";
import { showNumber } from "./template-draft";
import { keepLinked, linkAt, restsAfter } from "./supersets";
import { startRest } from "./workout-rest";
import {
  liveExercise,
  type LastByExercise,
  type LiveExercise,
  type LiveSet,
  type WorkoutDraft,
} from "./workout-draft";

// Changes to a running workout. Each takes the draft and gives back a new one.

const mapExercise = (d: WorkoutDraft, key: string, fn: (e: LiveExercise) => LiveExercise) => ({
  ...d,
  exercises: d.exercises.map((e) => (e.key === key ? fn(e) : e)),
});

const mapSet = (d: WorkoutDraft, key: string, i: number, fn: (s: LiveSet) => LiveSet) =>
  mapExercise(d, key, (e) => ({ ...e, sets: e.sets.map((s, j) => (j === i ? fn(s) : s)) }));

export const editLiveSet = (d: WorkoutDraft, key: string, i: number, patch: Partial<LiveSet>) =>
  mapSet(d, key, i, (s) => ({ ...s, ...patch }));

/**
 * Ticks a set done (or not). Empty numbers take last time's for that row, and ticking a set starts the rest
 * timer.
 */
export function toggleDone(d: WorkoutDraft, key: string, i: number, now: number): WorkoutDraft {
  const exercise = d.exercises.find((e) => e.key === key);
  const set = exercise?.sets[i];
  if (!exercise || !set) return d;
  if (set.done) return mapSet(d, key, i, (s) => ({ ...s, done: false }));
  const last = exercise.last[i];
  const fill = (text: string, value: number | null | undefined) =>
    text.trim() === "" ? showNumber(value ?? null) : text;
  const next = mapSet(d, key, i, (s) => ({
    ...s,
    kg: fill(s.kg, last?.kg),
    reps: fill(s.reps, last?.reps),
    seconds: fill(s.seconds, last?.seconds),
    done: true,
  }));
  // In a superset the rest comes after the last of its exercises.
  const at = d.exercises.indexOf(exercise);
  return restsAfter(d.exercises, at) ? startRest(next, exercise.restSeconds, now) : next;
}

/**
 * Another set like the last one, not done yet, with the numbers its row shows: what's typed, else last time's
 * (shown as the field's placeholder), since the new row has no last time of its own.
 */
export const addLiveSet = (d: WorkoutDraft, key: string) =>
  mapExercise(d, key, (e) => {
    const like = e.sets.at(-1) ?? { warmup: false, kg: "", reps: "", seconds: "", done: false };
    const before = e.last[e.sets.length - 1];
    const shown = (field: "kg" | "reps" | "seconds") =>
      like[field] || showNumber(before?.[field] ?? null);
    const set = { warmup: false, kg: shown("kg"), reps: shown("reps"), seconds: shown("seconds") };
    return { ...e, sets: [...e.sets, { ...set, done: false }] };
  });

export const removeLiveSet = (d: WorkoutDraft, key: string, i: number) =>
  mapExercise(d, key, (e) => ({ ...e, sets: e.sets.filter((_, j) => j !== i) }));

export const removeLiveExercise = (d: WorkoutDraft, key: string) => ({
  ...d,
  exercises: keepLinked(d.exercises, (e) => e.key !== key),
});

/** Joins the exercise at `i` to the one above into a superset, or splits them. */
export const linkLiveExercise = (d: WorkoutDraft, i: number, linked: boolean) => ({
  ...d,
  exercises: linkAt(d.exercises, i, linked),
});

export const addLiveExercises = (d: WorkoutDraft, picked: Exercise[], last: LastByExercise) => ({
  ...d,
  exercises: [...d.exercises, ...picked.map((e) => liveExercise(e, last))],
});

/**
 * Puts another exercise in this one's place with the new one's own last sets. Sets already done stay with the
 * old exercise, so a swap happens before starting it; when some are done, the new one goes in right after.
 */
export function swapLiveExercise(
  d: WorkoutDraft,
  key: string,
  to: Exercise,
  last: LastByExercise,
): WorkoutDraft {
  const i = d.exercises.findIndex((e) => e.key === key);
  const from = d.exercises[i];
  if (!from) return d;
  // Without a last time, it keeps this exercise's sets and reps, with the weight left to fill in.
  const base = liveExercise(to, last);
  const keepShape = !last[to.id] && from.exercise.tracking === to.tracking;
  const swapped: LiveExercise = {
    ...base,
    restSeconds: from.restSeconds,
    supersetWithPrevious: from.supersetWithPrevious,
    sets: keepShape ? from.sets.map((s) => ({ ...s, kg: "", done: false })) : base.sets,
    swappedFrom: from.swappedFrom ?? from.exercise,
  };
  const keep = from.sets.some((s) => s.done) ? [from] : [];
  const exercises = [...d.exercises];
  exercises.splice(i, 1, ...keep, swapped);
  return { ...d, exercises };
}
