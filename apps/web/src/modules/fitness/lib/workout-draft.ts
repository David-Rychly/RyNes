import type { Exercise, SetTarget, Template, TemplateExerciseInput } from "@repo/shared/fitness";
import { showNumber } from "./template-draft";

/** A set in a running workout: numbers stay text while typed. */
export type LiveSet = { warmup: boolean; kg: string; reps: string; seconds: string; done: boolean };

export type LiveExercise = {
  key: string;
  exercise: Exercise;
  restSeconds: number;
  /** Done back to back with the exercise above (a superset). */
  supersetWithPrevious: boolean;
  sets: LiveSet[];
  /** Last time's sets, shown beside each row as the numbers to beat. */
  last: SetTarget[];
  /** The exercise this one replaced, when it was swapped in. */
  swappedFrom: Exercise | null;
};

/** The template as it was at the start, to offer updating it at the end. */
export type WorkoutPlan = {
  id: string;
  name: string;
  note: string;
  /** With each exercise's name, to say which were left out. */
  exercises: (TemplateExerciseInput & { name: string })[];
};

/** A running workout. It lives on the phone until it's finished. */
export type WorkoutDraft = {
  version: 1;
  name: string;
  startedAt: string;
  plan: WorkoutPlan | null;
  exercises: LiveExercise[];
  /** When the rest timer runs out, in ms since 1970; null when not resting. */
  restUntil: number | null;
  /** How long the current rest is in all, in ms, for its progress bar. Missing in drafts from before. */
  restLength?: number | null;
  note: string;
};

/** Last time's sets for each exercise the person has done, by exercise id. */
export type LastByExercise = Record<string, SetTarget[]>;

export const newKey = () => Math.random().toString(36).slice(2, 10);

const toLive = (s: SetTarget): LiveSet => ({
  warmup: s.warmup,
  kg: showNumber(s.kg),
  reps: showNumber(s.reps),
  seconds: showNumber(s.seconds),
  done: false,
});

const DEFAULT_SET = (timed: boolean): SetTarget => ({
  warmup: false,
  kg: null,
  reps: timed ? null : 10,
  seconds: timed ? 30 : null,
});

/** An exercise to do: exactly last time's sets, else the plan's, else three sets of 10 (or 30 seconds). */
export function liveExercise(
  exercise: Exercise,
  last: LastByExercise,
  planned?: { restSeconds: number; supersetWithPrevious: boolean; sets: SetTarget[] },
): LiveExercise {
  const before = last[exercise.id] ?? [];
  const timed = exercise.tracking === "time";
  const sets = before.length ? before : (planned?.sets ?? Array(3).fill(DEFAULT_SET(timed)));
  return {
    key: newKey(),
    exercise,
    restSeconds: planned?.restSeconds ?? 0,
    supersetWithPrevious: planned?.supersetWithPrevious ?? false,
    sets: sets.map(toLive),
    last: before,
    swappedFrom: null,
  };
}

/** A new workout from a template, or an empty one. */
export function startWorkout(
  template: Template | null,
  last: LastByExercise,
  now = new Date(),
): WorkoutDraft {
  return {
    version: 1,
    name: template?.name ?? "Workout",
    startedAt: now.toISOString(),
    plan: template && {
      id: template.id,
      name: template.name,
      note: template.note,
      exercises: template.exercises.map(({ exercise, ...planned }) => ({
        ...planned,
        name: exercise.name,
      })),
    },
    exercises: (template?.exercises ?? []).map((p) => liveExercise(p.exercise, last, p)),
    restUntil: null,
    note: "",
  };
}
