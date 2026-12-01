import type { Exercise, Template, TemplateInput, TemplateSummary } from "@repo/shared/fitness";
import type { ExerciseRepository, TemplateRepository } from "../repository";
import { FitnessError, NO_EXERCISE, NO_TEMPLATE } from "./errors";
import { copyName, fitSet } from "./sets";

export function createTemplatesService(
  templates: TemplateRepository,
  exercises: ExerciseRepository,
) {
  async function find(id: string): Promise<Template> {
    const template = await templates.find(id);
    if (!template) throw new FitnessError(404, NO_TEMPLATE);
    return template;
  }

  /** The template, when it's the person's own. Anyone can look at a template; only its owner changes it. */
  async function own(id: string, userId: string): Promise<Template> {
    const template = await find(id);
    if (template.ownerId !== userId) {
      throw new FitnessError(
        403,
        `This is ${template.ownerName}'s template. Copy it to make your own.`,
      );
    }
    return template;
  }

  /**
   * The input with every set fitted to its exercise. Exercises must be on the list, except ones the template
   * already had: they stay even after leaving the list.
   */
  async function check(input: TemplateInput, current?: Template): Promise<TemplateInput> {
    const known = new Map<string, Exercise>(
      current?.exercises.map((e) => [e.exerciseId, e.exercise]),
    );
    for (const e of await exercises.list()) known.set(e.id, e);
    return {
      ...input,
      exercises: input.exercises.map((planned) => {
        const exercise = known.get(planned.exerciseId);
        if (!exercise) throw new FitnessError(400, NO_EXERCISE);
        return { ...planned, sets: planned.sets.map((s) => fitSet(s, exercise)) };
      }),
    };
  }

  return {
    list: (): Promise<TemplateSummary[]> => templates.list(),
    find,

    create: async (input: TemplateInput, userId: string) =>
      templates.create(await check(input), userId),

    async update(id: string, input: TemplateInput, userId: string): Promise<Template> {
      const current = await own(id, userId);
      const saved = await templates.update(id, await check(input, current));
      if (!saved) throw new FitnessError(404, NO_TEMPLATE);
      return saved;
    },

    async remove(id: string, userId: string): Promise<void> {
      await own(id, userId);
      await templates.remove(id);
    },

    /** A copy of anyone's template for the person, named so it doesn't clash with their own. */
    async copy(id: string, userId: string): Promise<Template> {
      const [source, all] = await Promise.all([find(id), templates.list()]);
      const mine = all.filter((t) => t.ownerId === userId).map((t) => t.name);
      const { name, note, exercises: planned } = source;
      return templates.create(
        {
          name: copyName(name, mine),
          note,
          exercises: planned.map(({ exerciseId, restSeconds, supersetWithPrevious, sets }) => ({
            exerciseId,
            restSeconds,
            supersetWithPrevious,
            sets,
          })),
        },
        userId,
      );
    },
  };
}
