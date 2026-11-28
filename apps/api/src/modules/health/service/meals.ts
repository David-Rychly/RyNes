import { weekdayIndex, type MealSlot, type PlannedMeal } from "@repo/shared/health";
import { addDays, todayKey } from "../../../core/days";
import type { DishRepository, MealRepository, MeRepository } from "../repository";
import { HealthError, NO_DISH } from "./errors";
import { planFill } from "./plan-fill";

/** How far back the fill looks, to continue leftovers and to rotate dishes. */
const HISTORY_DAYS = 14;

const daysFrom = (from: string, count: number) =>
  Array.from({ length: count }, (_, i) => addDays(from, i));

export function createMealsService(
  meals: MealRepository,
  dishes: DishRepository,
  me: MeRepository,
) {
  return {
    list(from: string, days: number): Promise<PlannedMeal[]> {
      return meals.list(from, addDays(from, days - 1));
    },

    /** Plans one meal, or clears it when `dishId` is null. */
    async set(day: string, slot: MealSlot, dishId: string | null, userId: string): Promise<void> {
      if (dishId === null) return meals.clear(day, slot);
      const dish = await dishes.find(dishId);
      if (!dish) throw new HealthError(404, NO_DISH);
      if (!dish.slots.includes(slot))
        throw new HealthError(400, `${dish.name} isn't listed for ${slot}.`);
      await meals.set({ day, slot, dishId }, userId);
    },

    /** Fills the empty meals from today on, leaving the fast day of whoever asked empty. */
    async fill(from: string, days: number, userId: string, now = new Date()): Promise<number> {
      const today = todayKey(now);
      const wanted = daysFrom(from, days).filter((day) => day >= today);
      if (wanted.length === 0) return 0;

      const [list, planned, profile] = await Promise.all([
        dishes.list(),
        meals.list(addDays(wanted[0]!, -HISTORY_DAYS), wanted.at(-1)!),
        me.profile(userId),
      ]);
      const choices = planFill({
        dishes: list,
        existing: planned.map((m) => ({ day: m.day, slot: m.slot, dishId: m.dish.id })),
        days: wanted,
        isFastDay: (day) => weekdayIndex(day) === profile?.fastDay,
      });
      return meals.add(choices, userId);
    },
  };
}
