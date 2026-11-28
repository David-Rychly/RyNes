import type { Dish, DishInput } from "@repo/shared/health";
import { todayKey } from "../../../core/days";
import type { DishRepository } from "../repository";
import { HealthError, NO_DISH } from "./errors";

/** A quick dish covers just its own meal, whatever the form sent. */
const tidy = (input: DishInput): DishInput => ({
  ...input,
  slots: [...new Set(input.slots)],
  portions: input.prep === "quick" ? 1 : input.portions,
});

export function createDishesService(repo: DishRepository) {
  return {
    list: (): Promise<Dish[]> => repo.list(),

    create: (input: DishInput, userId: string) => repo.create(tidy(input), userId),

    async update(id: string, input: DishInput): Promise<Dish> {
      const dish = await repo.update(id, tidy(input));
      if (!dish) throw new HealthError(404, NO_DISH);
      return dish;
    },

    /** Takes the dish off the list and out of the plan from today on. */
    async remove(id: string, now = new Date()): Promise<void> {
      if (!(await repo.remove(id, todayKey(now)))) throw new HealthError(404, NO_DISH);
    },
  };
}
