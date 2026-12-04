import { ExerciseInput, type BodyPart, type Exercise } from "@repo/shared/fitness";

/** The exercise form's fields: links stay text while being typed, empty meaning none. */
export type ExerciseDraft = Omit<ExerciseInput, "videoUrl" | "imageUrl"> & {
  videoUrl: string;
  imageUrl: string;
};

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

/** What to send, or the first thing to fix. A move without a movement name is its own movement. */
export const parseExercise = (draft: ExerciseDraft) =>
  ExerciseInput.safeParse({
    ...draft,
    movement: draft.movement.trim() || draft.name.trim(),
    videoUrl: draft.videoUrl.trim() || null,
    imageUrl: draft.imageUrl.trim() || null,
  });
