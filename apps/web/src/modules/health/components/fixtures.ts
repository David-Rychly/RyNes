import type { Dish, MyHealth, PlannedMeal } from "@repo/shared/health";
import { addDays } from "@/lib/days";
import type { ActionResult } from "../lib";

/** A Monday. */
export const storyToday = "2026-11-30";

const dish = (id: string, name: string, extra: Partial<Dish> = {}): Dish => ({
  id,
  name,
  slots: ["lunch"],
  kcal: 600,
  proteinG: 40,
  prep: "quick",
  portions: 1,
  notes: "",
  ...extra,
});

const oats = dish("oats", "Overnight oats with quark and banana", {
  slots: ["breakfast"],
  kcal: 450,
  proteinG: 29,
  notes: "50 g oats, 150 g quark, 100 ml milk, 1 banana.",
});
const eggs = dish("eggs", "Scrambled eggs on rye", {
  slots: ["breakfast"],
  kcal: 400,
  proteinG: 23,
});
const chilli = dish("chilli", "Turkey bean chilli with rice", {
  kcal: 655,
  proteinG: 47,
  prep: "batch",
  portions: 3,
  notes: "Per portion: 150 g minced turkey, 120 g beans, tomatoes, 50 g rice.",
});
const wrap = dish("wrap", "Chicken wrap with yogurt sauce", { proteinG: 52 });
const salmon = dish("salmon", "Salmon, rice and green beans", {
  slots: ["dinner"],
  kcal: 525,
  proteinG: 32,
});
const feast = dish("feast", "Sunday roast with dumplings", {
  slots: ["dinner"],
  kcal: 900,
  proteinG: 45,
});

export const dishes: Dish[] = [wrap, oats, salmon, eggs, feast, chilli];

const planned = (offset: number, slot: PlannedMeal["slot"], d: Dish): PlannedMeal => ({
  day: addDays(storyToday, offset),
  slot,
  dish: d,
});

/** Today is full and within the target, Tuesday has leftovers, Wednesday is over, the rest is open. */
export const meals: PlannedMeal[] = [
  planned(0, "breakfast", oats),
  planned(0, "lunch", chilli),
  planned(0, "dinner", salmon),
  planned(1, "lunch", chilli),
  planned(2, "breakfast", eggs),
  planned(2, "lunch", chilli),
  planned(2, "dinner", feast),
];

export const todaysMeals = meals.filter((m) => m.day === storyToday);

/** An invented person, not anyone in the family. */
export const health: MyHealth = {
  profile: {
    sex: "male",
    birthYear: 1985,
    heightCm: 182,
    activity: "sitting",
    targetKg: 82,
    dailyKcal: 1800,
    fastDay: null,
  },
  weights: [
    { day: addDays(storyToday, -42), kg: 96 },
    { day: addDays(storyToday, -35), kg: 95.2 },
    { day: addDays(storyToday, -28), kg: 95.4 },
    { day: addDays(storyToday, -21), kg: 94.1 },
    { day: addDays(storyToday, -14), kg: 93.5 },
    { day: addDays(storyToday, -7), kg: 92.8 },
    { day: storyToday, kg: 92.1 },
  ],
  targets: {
    proteinG: 130,
    perSlot: { breakfast: 490, lunch: 680, dinner: 630 },
    burnKcal: 2250,
    kgToGo: 10.1,
    weeklyKg: 0.37,
    expectedBy: "2027-06-08",
  },
};

export const noHealth: MyHealth = { profile: null, weights: [], targets: null };

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

/** Pretend servers: they answer after a moment, so saving states show. */
export const succeed = async (): Promise<ActionResult> => (await wait(), { status: "done" });
export const fail = async () => {
  await wait();
  return { status: "failed", error: "Couldn't reach the server. Try again in a moment." } as const;
};
