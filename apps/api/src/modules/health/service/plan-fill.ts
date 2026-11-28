import type { Dish, MealSlot } from "@repo/shared/health";
import { addDays } from "../../../core/days";
import type { MealChoice } from "../repository";

const SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner"];

type Candidate = Pick<Dish, "id" | "slots" | "prep" | "portions">;

/**
 * Chooses dishes for the empty meals of `days` (in order), so that most meals need no cooking:
 * a cooked-ahead dish repeats until its portions are used up, lunch prefers those, dinner takes a quick dish on
 * a day that already starts a lunch, and otherwise the dish not eaten for longest wins. Fast days are left empty.
 * `existing` is what's already planned, including earlier days; none of it is changed.
 */
export function planFill({
  dishes,
  existing,
  days,
  isFastDay = () => false,
}: {
  dishes: Candidate[];
  existing: MealChoice[];
  days: string[];
  isFastDay?: (day: string) => boolean;
}): MealChoice[] {
  const plan = new Map(existing.map((m) => [`${m.day} ${m.slot}`, m.dishId]));
  const byId = new Map(dishes.map((d) => [d.id, d]));
  const added: MealChoice[] = [];

  const eatingDayBefore = (day: string) => {
    const before = addDays(day, -1);
    return isFastDay(before) ? addDays(before, -1) : before;
  };

  /** The cooked dish from the day before, while it still has portions left. */
  function leftover(day: string, slot: MealSlot): Candidate | undefined {
    let at = eatingDayBefore(day);
    const dish = byId.get(plan.get(`${at} ${slot}`) ?? "");
    if (!dish || dish.prep !== "batch" || !dish.slots.includes(slot)) return undefined;
    let eaten = 0;
    for (; plan.get(`${at} ${slot}`) === dish.id; at = eatingDayBefore(at)) eaten++;
    return eaten < dish.portions ? dish : undefined;
  }

  /** The last day before `day` that `id` was planned; empty when never. */
  function lastEaten(id: string, day: string) {
    let last = "";
    for (const [key, dishId] of plan) {
      const on = key.slice(0, 10);
      if (dishId === id && on < day && on > last) last = on;
    }
    return last;
  }

  function pick(day: string, slot: MealSlot, cookedLunch: boolean): Candidate | undefined {
    const all = dishes.filter((d) => d.slots.includes(slot));
    const preferred =
      slot === "lunch"
        ? all.filter((d) => d.prep === "batch")
        : slot === "dinner" && cookedLunch
          ? all.filter((d) => d.prep === "quick")
          : all;
    const pool = preferred.length > 0 ? preferred : all;
    // Sorting is stable, so dishes never eaten keep the list's order.
    return [...pool].sort((a, b) => lastEaten(a.id, day).localeCompare(lastEaten(b.id, day)))[0];
  }

  for (const day of days) {
    if (isFastDay(day)) continue;
    let cookedLunch = false;
    for (const slot of SLOTS) {
      if (plan.has(`${day} ${slot}`)) continue;
      const again = leftover(day, slot);
      const dish = again ?? pick(day, slot, cookedLunch);
      if (!dish) continue;
      if (slot === "lunch" && !again && dish.prep === "batch") cookedLunch = true;
      plan.set(`${day} ${slot}`, dish.id);
      added.push({ day, slot, dishId: dish.id });
    }
  }
  return added;
}
