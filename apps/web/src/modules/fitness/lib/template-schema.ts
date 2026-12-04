import { z } from "zod";
import { TemplateInput, type Exercise } from "@repo/shared/fitness";
import { readNumber, type TemplateDraft } from "./template-draft";

/** A number as typed: "22,5" or "22.5"; empty is none, anything else unreadable is an error. */
const typedNumber = z.string().transform((text, ctx) => {
  const value = readNumber(text);
  if (value === null && text.trim() !== "") {
    ctx.issues.push({ code: "custom", message: "Use a number.", input: text });
    return z.NEVER;
  }
  return value;
});

const DraftExercise = z.object({
  key: z.string(),
  exercise: z.custom<Exercise>(),
  restSeconds: z.number(),
  supersetWithPrevious: z.boolean(),
  sets: z.array(
    z.object({ warmup: z.boolean(), kg: typedNumber, reps: typedNumber, seconds: typedNumber }),
  ),
});

/**
 * The template editor's form: a `TemplateDraft` in, a `TemplateInput` out. Errors keep the draft's
 * paths (`exercises.0.sets.1.kg`), so each one can show next to its field.
 */
export const TemplateDraftSchema = z
  // Name and note are checked here too, so their errors show alongside an unreadable number.
  .object({
    name: TemplateInput.shape.name,
    note: TemplateInput.shape.note,
    exercises: z.array(DraftExercise),
  })
  .transform((d): z.input<typeof TemplateInput> => ({
    name: d.name,
    note: d.note,
    exercises: d.exercises.map((e) => {
      const timed = e.exercise.tracking === "time";
      return {
        exerciseId: e.exercise.id,
        restSeconds: e.restSeconds,
        supersetWithPrevious: e.supersetWithPrevious,
        sets: e.sets.map((s) => ({
          ...s,
          reps: timed ? null : s.reps,
          seconds: timed ? s.seconds : null,
        })),
      };
    }),
  }))
  .pipe(TemplateInput);

// The draft type and the schema's input describe the same thing.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
true satisfies Same<z.input<typeof TemplateDraftSchema>, TemplateDraft>;
