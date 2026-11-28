import {
  weekdayIndex,
  type Dish,
  type MealSlot,
  type PlannedMeal,
  type Profile,
} from "@repo/shared/health";
import { addDays, formatDay } from "@/lib/days";
import { SLOTS } from "../constants";

/** The plan looked up by day and meal. */
export type Plan = Map<string, Dish>;

export const mealKey = (day: string, slot: MealSlot) => `${day} ${slot}`;
export const indexPlan = (meals: PlannedMeal[]): Plan =>
  new Map(meals.map((m) => [mealKey(m.day, m.slot), m.dish]));

export const daysFrom = (from: string, count: number) =>
  Array.from({ length: count }, (_, i) => addDays(from, i));

/** "Today", "Tomorrow" or "Mon 1 Dec". */
export const dayName = (day: string, today: string) =>
  day === today ? "Today" : day === addDays(today, 1) ? "Tomorrow" : formatDay(day);

export const isFastDay = (day: string, profile: Pick<Profile, "fastDay"> | null) =>
  profile?.fastDay === weekdayIndex(day);

export const mealsOn = (plan: Plan, day: string) =>
  SLOTS.flatMap((slot) => {
    const dish = plan.get(mealKey(day, slot));
    return dish ? [{ slot, dish }] : [];
  });

/**
 * For a cooked-ahead dish: whether this is the day to cook it or one that eats what's left. A day with nothing
 * planned at all (a fast day) doesn't break the run. Null for quick dishes and empty meals.
 */
export function cookNote(plan: Plan, day: string, slot: MealSlot) {
  const dish = plan.get(mealKey(day, slot));
  if (!dish || dish.prep !== "batch") return null;
  const before = (d: string) => {
    const previous = addDays(d, -1);
    return mealsOn(plan, previous).length === 0 ? addDays(previous, -1) : previous;
  };
  let eaten = 0;
  for (let at = before(day); plan.get(mealKey(at, slot))?.id === dish.id; at = before(at)) eaten++;
  if (eaten % dish.portions !== 0) return { cook: false, label: "Leftovers" };
  return { cook: true, label: dish.portions > 1 ? `Cook, ${dish.portions} days` : "Cook" };
}

export type DayTotal = { kcal: number; proteinG: number; meals: number };

export const dayTotal = (plan: Plan, day: string): DayTotal =>
  mealsOn(plan, day).reduce(
    (sum, { dish }) => ({
      kcal: sum.kcal + dish.kcal,
      proteinG: sum.proteinG + dish.proteinG,
      meals: sum.meals + 1,
    }),
    { kcal: 0, proteinG: 0, meals: 0 },
  );

/** How far over the target still counts as on it. */
const LEEWAY = 50;

/** How a day stands against the daily target, when there is one. */
export function totalState({ kcal, meals }: DayTotal, target: number | null) {
  if (target !== null && kcal > target + LEEWAY) return "over" as const;
  return target !== null && meals === SLOTS.length ? ("within" as const) : ("open" as const);
}
