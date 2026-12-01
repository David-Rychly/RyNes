import {
  volumeKg,
  workingSets,
  type SetTarget,
  type TemplateInput,
  type WorkoutInput,
} from "@repo/shared/fitness";
import { keepLinked } from "./supersets";
import { readNumber } from "./template-draft";
import type { LiveExercise, LiveSet, WorkoutDraft } from "./workout-draft";

const toSet = (s: LiveSet, e: LiveExercise): SetTarget => {
  const timed = e.exercise.tracking === "time";
  return {
    warmup: s.warmup,
    kg: readNumber(s.kg),
    reps: timed ? null : readNumber(s.reps),
    seconds: timed ? readNumber(s.seconds) : null,
  };
};

const filled = (s: LiveSet) => [s.kg, s.reps, s.seconds].some((v) => v.trim() !== "");

/**
 * The exercises with at least one working set done, each with its done sets. Warm-ups count when filled in, ticked
 * or not, since few people tick them.
 */
export const doneExercises = (d: WorkoutDraft) =>
  keepLinked(d.exercises, (e) => e.sets.some((s) => s.done && !s.warmup)).map((e) => ({
    ...e,
    sets: e.sets.filter((s) => s.done || (s.warmup && filled(s))),
  }));

/** What to send when the workout is finished. */
export const toWorkoutInput = (d: WorkoutDraft, finishedAt: Date): WorkoutInput => ({
  templateId: d.plan?.id ?? null,
  name: d.name,
  note: d.note,
  startedAt: d.startedAt,
  finishedAt: finishedAt.toISOString(),
  exercises: doneExercises(d).map((e) => ({
    exerciseId: e.exercise.id,
    supersetWithPrevious: e.supersetWithPrevious,
    sets: e.sets.map((s) => toSet(s, e)),
  })),
});

/** Working sets done, kg lifted (as history counts it) and minutes taken. */
export function workoutTotals(d: WorkoutDraft, now: Date) {
  const { exercises } = toWorkoutInput(d, now);
  const sets = exercises.flatMap((e) => e.sets);
  const minutes = Math.max(0, Math.round((now.getTime() - Date.parse(d.startedAt)) / 60000));
  return { sets: workingSets(sets).length, kg: volumeKg(sets), minutes };
}

const working = (sets: { warmup: boolean }[]) => sets.filter((s) => !s.warmup).length;
const lower = (name: string) => name.charAt(0).toLowerCase() + name.slice(1);

/** How today differed from the template, in short lines; empty when it went as planned. */
export function templateChanges(d: WorkoutDraft): string[] {
  if (!d.plan) return [];
  const done = doneExercises(d);
  const planned = new Map(d.plan.exercises.map((p) => [p.exerciseId, p]));
  const lines: string[] = [];
  for (const e of done) {
    const plan = planned.get(e.exercise.id);
    if (e.swappedFrom && !plan) {
      lines.push(`${e.swappedFrom.name} swapped for ${lower(e.exercise.name)}`);
    } else if (!plan) {
      lines.push(`${e.exercise.name} added`);
    } else if (working(e.sets) !== working(plan.sets)) {
      lines.push(
        `${working(e.sets)} sets of ${lower(e.exercise.name)} instead of ${working(plan.sets)}`,
      );
    }
  }
  const doneIds = new Set(done.map((e) => e.exercise.id));
  const swappedIds = new Set(done.flatMap((e) => (e.swappedFrom ? [e.swappedFrom.id] : [])));
  const skipped = d.plan.exercises.filter(
    (p) => !doneIds.has(p.exerciseId) && !swappedIds.has(p.exerciseId),
  );
  for (const p of skipped) lines.push(`${p.name} left out`);
  return lines;
}

/** The template rewritten as today went: the exercises done, in order, with today's sets. */
export const templateUpdate = (d: WorkoutDraft): TemplateInput => ({
  name: d.plan?.name ?? d.name,
  note: d.plan?.note ?? "",
  exercises: doneExercises(d).map((e) => ({
    exerciseId: e.exercise.id,
    restSeconds: e.restSeconds,
    supersetWithPrevious: e.supersetWithPrevious,
    sets: e.sets.map((s) => toSet(s, e)),
  })),
});
