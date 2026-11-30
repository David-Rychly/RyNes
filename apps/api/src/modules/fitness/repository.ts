import type { Exercise, ExerciseInput } from "@repo/shared/fitness";

export interface ExerciseRepository {
  /** Exercises on the list (not removed), by name. */
  list(): Promise<Exercise[]>;
  /** Undefined when there's no such exercise or it was removed. */
  find(id: string): Promise<Exercise | undefined>;
  create(input: ExerciseInput, userId: string): Promise<Exercise>;
  /** Undefined when there's no such exercise. */
  update(id: string, input: ExerciseInput): Promise<Exercise | undefined>;
  /** Takes it off the list. False when there's no such exercise. */
  remove(id: string): Promise<boolean>;
}
