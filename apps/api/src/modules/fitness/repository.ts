import type {
  DoneSet,
  Exercise,
  ExerciseInput,
  LastSets,
  Template,
  TemplateInput,
  TemplateSummary,
  WorkoutInput,
} from "@repo/shared/fitness";

export interface ExerciseRepository {
  /** Exercises on the list (not removed), by name. */
  list(): Promise<Exercise[]>;
  /** Undefined when there's no such exercise or it was removed. */
  find(id: string): Promise<Exercise | undefined>;
  /** These exercises, removed ones too; ids that don't exist are left out. */
  findMany(ids: string[]): Promise<Exercise[]>;
  create(input: ExerciseInput, userId: string): Promise<Exercise>;
  /** Undefined when there's no such exercise. */
  update(id: string, input: ExerciseInput): Promise<Exercise | undefined>;
  /** Takes it off the list. False when there's no such exercise. */
  remove(id: string): Promise<boolean>;
}

export interface TemplateRepository {
  /** Everyone's templates, by owner then name. */
  list(): Promise<TemplateSummary[]>;
  /** Undefined when there's no such template. */
  find(id: string): Promise<Template | undefined>;
  create(input: TemplateInput, userId: string): Promise<Template>;
  /** Replaces the name, note and exercises. Undefined when there's no such template. */
  update(id: string, input: TemplateInput): Promise<Template | undefined>;
  /** False when there's no such template. */
  remove(id: string): Promise<boolean>;
}

/** A finished workout without its sets. Times are ISO strings. */
export type WorkoutRow = {
  id: string;
  userId: string;
  name: string;
  note: string;
  startedAt: string;
  finishedAt: string;
};

/** One exercise done in one workout, with its sets in order. */
export type DoneRow = {
  workoutId: string;
  workoutName: string;
  finishedAt: string;
  exerciseId: string;
  supersetWithPrevious: boolean;
  sets: DoneSet[];
};

export interface WorkoutRepository {
  /** Saves a finished workout with its sets. Returns its id. */
  create(input: WorkoutInput, userId: string): Promise<string>;
  /** For every exercise the person has done, the sets of the last workout that had it. */
  lastSets(userId: string): Promise<LastSets[]>;
  /** The person's workouts, newest first, finished before `before` and at or after `after` when given. */
  list(
    userId: string,
    page: { before?: string; after?: string; limit: number },
  ): Promise<WorkoutRow[]>;
  /** Undefined when there's no such workout. */
  find(id: string): Promise<WorkoutRow | undefined>;
  /** Everything the person has done, or only one exercise, oldest workout first. */
  done(userId: string, exerciseId?: string): Promise<DoneRow[]>;
  /** False when there's no such workout. */
  remove(id: string): Promise<boolean>;
}
