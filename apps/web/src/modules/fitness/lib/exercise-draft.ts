import { z } from "zod";
import { ExerciseInput, type BodyPart, type Exercise } from "@repo/shared/fitness";

/** A link as typed: empty means none. */
const typedLink = z
  .string()
  .trim()
  .transform((v) => v || null)
  .pipe(ExerciseInput.shape.videoUrl);

/**
 * The exercise form: links stay text while being typed, and a move without a movement name is its
 * own movement. What it outputs is an `ExerciseInput`.
 */
export const ExerciseDraftSchema = ExerciseInput.extend({
  movement: z.string(),
  videoUrl: typedLink,
  imageUrl: typedLink,
})
  .transform((d) => ({ ...d, movement: d.movement.trim() || d.name }))
  .pipe(ExerciseInput);

/** The exercise form's fields as typed. */
export type ExerciseDraft = z.input<typeof ExerciseDraftSchema>;

/** The fields of `exercise`, or of a new one for the body part being looked at. */
export const toExerciseDraft = (
  exercise: Exercise | null,
  bodyPart: BodyPart = "chest",
): ExerciseDraft =>
  exercise
    ? { ...exercise, videoUrl: exercise.videoUrl ?? "", imageUrl: exercise.imageUrl ?? "" }
    : {
        name: "",
        description: "",
        bodyPart,
        alsoWorks: [],
        equipment: "machine",
        tracking: "weight",
        movement: "",
        videoUrl: "",
        imageUrl: "",
        guide: null,
      };
