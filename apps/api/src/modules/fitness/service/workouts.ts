import type { LastSets, WorkoutInput } from "@repo/shared/fitness";
import type { ExerciseRepository, TemplateRepository, WorkoutRepository } from "../repository";
import { FitnessError, NO_EXERCISE } from "./errors";
import { fitSet } from "./sets";

export function createWorkoutsService(
  workouts: WorkoutRepository,
  exercises: ExerciseRepository,
  templates: TemplateRepository,
) {
  /** The template id, when it's still there and the person's own; otherwise none. */
  async function ownTemplate(id: string | null, userId: string): Promise<string | null> {
    if (!id) return null;
    const template = await templates.find(id);
    return template?.ownerId === userId ? id : null;
  }

  return {
    lastSets: (userId: string): Promise<LastSets[]> => workouts.lastSets(userId),

    /**
     * Saves a finished workout. Exercises taken off the list since still count: the workout was done. A template
     * deleted meanwhile just isn't linked, so a workout logged at the gym is never lost over it.
     */
    async create(input: WorkoutInput, userId: string): Promise<{ id: string }> {
      if (Date.parse(input.finishedAt) < Date.parse(input.startedAt)) {
        throw new FitnessError(400, "A workout can't finish before it starts.");
      }
      const ids = [...new Set(input.exercises.map((e) => e.exerciseId))];
      const known = new Map((await exercises.findMany(ids)).map((e) => [e.id, e]));
      const fitted = input.exercises.map((done) => {
        const exercise = known.get(done.exerciseId);
        if (!exercise) throw new FitnessError(400, NO_EXERCISE);
        return { ...done, sets: done.sets.map((s) => fitSet(s, exercise)) };
      });
      const templateId = await ownTemplate(input.templateId, userId);
      return { id: await workouts.create({ ...input, templateId, exercises: fitted }, userId) };
    },
  };
}
