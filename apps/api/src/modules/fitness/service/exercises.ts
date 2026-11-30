import type { Exercise, ExerciseInput } from "@repo/shared/fitness";
import type { ExerciseRepository } from "../repository";
import { FitnessError, NO_EXERCISE } from "./errors";

const sameName = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" }) === 0;

/** Other muscles without the main one or repeats; the movement matched to one already on the list. */
export function tidy(input: ExerciseInput, others: Exercise[]): ExerciseInput {
  const movement =
    others.find((e) => sameName(e.movement, input.movement))?.movement ?? input.movement;
  return {
    ...input,
    alsoWorks: [...new Set(input.alsoWorks)].filter((part) => part !== input.bodyPart),
    movement,
  };
}

export function createExercisesService(repo: ExerciseRepository) {
  /** The tidied input, after checking no other exercise has its name. */
  async function check(input: ExerciseInput, id: string | null): Promise<ExerciseInput> {
    const others = (await repo.list()).filter((e) => e.id !== id);
    const taken = others.find((e) => sameName(e.name, input.name));
    if (taken) throw new FitnessError(400, `There's already an exercise called ${taken.name}.`);
    return tidy(input, others);
  }

  return {
    list: (): Promise<Exercise[]> => repo.list(),

    async find(id: string): Promise<Exercise> {
      const exercise = await repo.find(id);
      if (!exercise) throw new FitnessError(404, NO_EXERCISE);
      return exercise;
    },

    create: async (input: ExerciseInput, userId: string) =>
      repo.create(await check(input, null), userId),

    async update(id: string, input: ExerciseInput): Promise<Exercise> {
      const exercise = await repo.update(id, await check(input, id));
      if (!exercise) throw new FitnessError(404, NO_EXERCISE);
      return exercise;
    },

    async remove(id: string): Promise<void> {
      if (!(await repo.remove(id))) throw new FitnessError(404, NO_EXERCISE);
    },
  };
}
