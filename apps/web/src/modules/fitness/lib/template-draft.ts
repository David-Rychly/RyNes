import {
  TemplateInput,
  type Exercise,
  type SetTarget,
  type Template,
  type TemplateExercise,
} from "@repo/shared/fitness";

/** A planned set while it's typed: numbers stay text, empty meaning none. */
export type DraftSet = { warmup: boolean; kg: string; reps: string; seconds: string };

/** A planned exercise in the editor. `key` tells apart two plans of the same exercise. */
export type DraftExercise = {
  key: string;
  exercise: Exercise;
  restSeconds: number;
  /** Done back to back with the exercise above (a superset). */
  supersetWithPrevious: boolean;
  sets: DraftSet[];
};

export type TemplateDraft = { name: string; note: string; exercises: DraftExercise[] };

/** "22,5" or "22.5" as a number; empty or unreadable is null. */
export const readNumber = (text: string): number | null => {
  const value = Number(text.trim().replace(",", "."));
  return text.trim() === "" || Number.isNaN(value) ? null : value;
};

/** A number as it's shown in a field, with a decimal comma. */
export const showNumber = (value: number | null) =>
  value === null ? "" : String(value).replace(".", ",");

const toDraftSet = (s: SetTarget): DraftSet => ({
  warmup: s.warmup,
  kg: showNumber(s.kg),
  reps: showNumber(s.reps),
  seconds: showNumber(s.seconds),
});

let nextKey = 0;
const key = () => `planned-${++nextKey}`;

const toDraftExercise = (e: TemplateExercise): DraftExercise => ({
  key: key(),
  exercise: e.exercise,
  restSeconds: e.restSeconds,
  supersetWithPrevious: e.supersetWithPrevious,
  sets: e.sets.map(toDraftSet),
});

/** A newly added exercise: three sets of 10 reps (or 30 seconds), no weight planned yet. */
export const planExercise = (exercise: Exercise): DraftExercise => {
  const timed = exercise.tracking === "time";
  const set = { warmup: false, kg: "", reps: timed ? "" : "10", seconds: timed ? "30" : "" };
  return {
    key: key(),
    exercise,
    restSeconds: 0,
    supersetWithPrevious: false,
    sets: [set, { ...set }, { ...set }],
  };
};

export const toTemplateDraft = (template: Template | null): TemplateDraft =>
  template
    ? {
        name: template.name,
        note: template.note,
        exercises: template.exercises.map(toDraftExercise),
      }
    : { name: "", note: "", exercises: [] };

/** What to send, or the first thing to fix. */
export const parseTemplate = (draft: TemplateDraft) =>
  TemplateInput.safeParse({
    name: draft.name,
    note: draft.note,
    exercises: draft.exercises.map((e) => ({
      exerciseId: e.exercise.id,
      restSeconds: e.restSeconds,
      supersetWithPrevious: e.supersetWithPrevious,
      sets: e.sets.map((s) => ({
        warmup: s.warmup,
        kg: readNumber(s.kg),
        reps: e.exercise.tracking === "time" ? null : readNumber(s.reps),
        seconds: e.exercise.tracking === "time" ? readNumber(s.seconds) : null,
      })),
    })),
  });
