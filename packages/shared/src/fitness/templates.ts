import { z } from "zod";
import { Exercise } from "./exercises";

// Templates: each person's own plans (a full-body day, push, legs). Others can see them and copy one.

/** One planned set. Which numbers count depends on the exercise's `tracking`. */
export const SetTarget = z.object({
  warmup: z.boolean(),
  /** kg, per hand for dumbbells and kettlebells; extra kg for bodyweight and timed sets. Null: none planned. */
  kg: z.number().min(0, "Weight can't be negative.").max(1000, "Keep it under 1000 kg.").nullable(),
  /** Reps; null for timed sets. */
  reps: z.int("Use whole reps.").min(1, "Plan at least 1 rep.").max(500, "Keep it under 500 reps.").nullable(),
  /** How long, for timed sets; null otherwise. */
  seconds: z
    .int("Use whole seconds.")
    .min(1, "Plan at least 1 second.")
    .max(36000, "Keep it under 10 hours.")
    .nullable(),
});
export type SetTarget = z.infer<typeof SetTarget>;

export const TemplateExerciseInput = z.object({
  exerciseId: z.string().min(1),
  /** Rest after each set; 0 means no timer. */
  restSeconds: z.int().min(0).max(900),
  /** Done back to back with the exercise above, resting only after the last of them (a superset). */
  supersetWithPrevious: z.boolean().default(false),
  sets: z.array(SetTarget).min(1, "Give every exercise at least one set.").max(20, "Keep it to 20 sets."),
});
export type TemplateExerciseInput = z.infer<typeof TemplateExerciseInput>;

export const TemplateInput = z.object({
  name: z.string().trim().min(1, "Give the template a name.").max(60, "Keep the name under 60 characters."),
  /** Anything to remember, shown when starting it. */
  note: z.string().trim().max(300, "Keep the note under 300 characters."),
  /** In the order they're done. */
  exercises: z.array(TemplateExerciseInput).max(30, "Keep it to 30 exercises."),
});
export type TemplateInput = z.infer<typeof TemplateInput>;

/** A planned exercise with the exercise itself, even when it has since left the list. */
export const TemplateExercise = TemplateExerciseInput.extend({ exercise: Exercise });
export type TemplateExercise = z.infer<typeof TemplateExercise>;

export const Template = TemplateInput.extend({
  id: z.string(),
  ownerId: z.string(),
  ownerName: z.string(),
  exercises: z.array(TemplateExercise),
});
export type Template = z.infer<typeof Template>;

/** A template as the Fitness page lists it. */
export const TemplateSummary = z.object({
  id: z.string(),
  name: z.string(),
  ownerId: z.string(),
  ownerName: z.string(),
  /** Exercise names, in order. */
  exercises: z.array(z.string()),
  /** Working sets, without warm-ups. */
  setCount: z.int(),
});
export type TemplateSummary = z.infer<typeof TemplateSummary>;
export const TemplateSummaryList = z.array(TemplateSummary);
