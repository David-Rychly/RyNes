import { z } from "zod";
import { GUIDE_NAMES, type GuideSlug } from "./guides";

// The family's shared exercise list.

/** The muscle group an exercise works. */
export const BodyPart = z.enum([
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "core",
  "glutes",
  "quads",
  "hamstrings",
  "calves",
  "fullBody",
  "cardio",
]);
export type BodyPart = z.infer<typeof BodyPart>;

export const Equipment = z.enum([
  "machine",
  "cable",
  "barbell",
  "dumbbell",
  "kettlebell",
  "bodyweight",
  "trx",
  "band",
  "other",
]);
export type Equipment = z.infer<typeof Equipment>;

/**
 * What a set records. `weight`: kg × reps. `bodyweight`: reps, with optional added kg. `time`: seconds, with
 * optional added kg. Dumbbell and kettlebell weights are per hand.
 */
export const Tracking = z.enum(["weight", "bodyweight", "time"]);
export type Tracking = z.infer<typeof Tracking>;

const link = z
  .url({ protocol: /^https?$/, error: "Use a full link starting with https://." })
  .max(500, "That link is too long.")
  .nullable();

export const ExerciseInput = z.object({
  name: z.string().trim().min(1, "Give the exercise a name.").max(80, "Keep the name under 80 characters."),
  /** How to do it. */
  description: z.string().trim().max(1000, "Keep it under 1000 characters."),
  bodyPart: BodyPart,
  /** Other muscles it works, without `bodyPart`. */
  alsoWorks: z.array(BodyPart).max(4, "Pick at most 4 other muscles."),
  equipment: Equipment,
  tracking: Tracking,
  /**
   * The same move with other equipment shares one movement ("Shoulder press" on a machine, with dumbbells, with a
   * barbell), so a workout can switch between them in one tap.
   */
  movement: z.string().trim().min(1, "Name the movement.").max(60, "Keep the movement under 60 characters."),
  videoUrl: link,
  /** A picture or animation of the move. */
  imageUrl: link,
  /** The Workout Guide drawing of the move (see `GUIDE_NAMES`), or none. */
  guide: z
    .enum(Object.keys(GUIDE_NAMES) as [GuideSlug, ...GuideSlug[]], {
      error: "Pick a drawing from the list.",
    })
    .nullable(),
});
export type ExerciseInput = z.infer<typeof ExerciseInput>;

export const Exercise = ExerciseInput.extend({ id: z.string() });
export type Exercise = z.infer<typeof Exercise>;
export const ExerciseList = z.array(Exercise);
