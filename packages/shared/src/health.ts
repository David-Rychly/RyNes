import { z } from "zod";
import { DayKey } from "./days";

// Health: dishes, the family's shared meal plan, and each person's own numbers and weigh-ins.

export const MealSlot = z.enum(["breakfast", "lunch", "dinner"]);
export type MealSlot = z.infer<typeof MealSlot>;

/** `quick`: 5-10 minutes, no real cooking. `batch`: cooked once, eaten on several days. */
export const Prep = z.enum(["quick", "batch"]);
export type Prep = z.infer<typeof Prep>;

export const DishInput = z.object({
  name: z.string().trim().min(1, "Give the dish a name.").max(80, "Keep the name under 80 characters."),
  /** The meals this dish can be planned for. */
  slots: z.array(MealSlot).min(1, "Pick at least one meal."),
  /** Per portion. */
  kcal: z
    .number()
    .int()
    .min(50, "Calories are between 50 and 2000.")
    .max(2000, "Calories are between 50 and 2000."),
  proteinG: z.number().int().min(0, "Protein can't be negative.").max(200, "Protein is at most 200 g."),
  prep: Prep,
  /** Days one cooking covers; 1 for quick dishes. */
  portions: z.number().int().min(1, "One cooking covers at least 1 day.").max(7, "One cooking covers at most 7 days."),
  /** Ingredients and how to make it. */
  notes: z.string().trim().max(500, "Keep it under 500 characters."),
});
export type DishInput = z.infer<typeof DishInput>;

export const Dish = DishInput.extend({ id: z.string() });
export type Dish = z.infer<typeof Dish>;
export const DishList = z.array(Dish);

export const PlannedMeal = z.object({ day: DayKey, slot: MealSlot, dish: Dish });
export type PlannedMeal = z.infer<typeof PlannedMeal>;
export const MealPlan = z.array(PlannedMeal);

export const MealRange = z.object({ from: DayKey, days: z.coerce.number().int().min(1).max(31) });
export type MealRange = z.infer<typeof MealRange>;

/** Null clears the meal. */
export const SetMeal = z.object({ dishId: z.string().nullable() });
export type SetMeal = z.infer<typeof SetMeal>;

export const FillResult = z.object({ added: z.number().int() });
export type FillResult = z.infer<typeof FillResult>;

export const Sex = z.enum(["male", "female"]);
export type Sex = z.infer<typeof Sex>;

export const Activity = z.enum(["sitting", "light", "active"]);
export type Activity = z.infer<typeof Activity>;

/** 0 is Monday, 6 is Sunday. */
export const Weekday = z.number().int().min(0).max(6);

/** The weekday of a day key, 0 for Monday. */
export const weekdayIndex = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;

const Kg = z
  .number()
  .min(30, "Weight is between 30 and 300 kg.")
  .max(300, "Weight is between 30 and 300 kg.");

export const Profile = z.object({
  sex: Sex,
  birthYear: z.number().int().min(1920, "Check the birth year.").max(2020, "Check the birth year."),
  heightCm: z
    .number()
    .int()
    .min(120, "Height is between 120 and 230 cm.")
    .max(230, "Height is between 120 and 230 cm."),
  activity: Activity,
  targetKg: Kg,
  /** What to eat on a normal day. It stays as set until changed. */
  dailyKcal: z
    .number()
    .int()
    .min(1200, "Eat at least 1200 kcal a day.")
    .max(5000, "That's over 5000 kcal."),
  /** One day a week without food, or null. */
  fastDay: Weekday.nullable(),
});
export type Profile = z.infer<typeof Profile>;

export const ProfileInput = Profile.extend({
  /** Null: work it out from the numbers. */
  dailyKcal: Profile.shape.dailyKcal.nullable(),
  /** Saved as today's weigh-in. Needed the first time. */
  currentKg: Kg.nullable(),
});
export type ProfileInput = z.infer<typeof ProfileInput>;

export const WeightInput = z.object({ kg: Kg });
export type WeightInput = z.infer<typeof WeightInput>;

export const WeightEntry = z.object({ day: DayKey, kg: z.number() });
export type WeightEntry = z.infer<typeof WeightEntry>;

export const Targets = z.object({
  proteinG: z.number().int(),
  perSlot: z.record(MealSlot, z.number().int()),
  /** Estimated kcal burned on a day at the latest weight. */
  burnKcal: z.number().int(),
  kgToGo: z.number(),
  /** Expected average loss at this daily target; 0 when the target doesn't lead there. */
  weeklyKg: z.number(),
  /** Roughly when the target weight is reached; null when already there or not on the way. */
  expectedBy: DayKey.nullable(),
});
export type Targets = z.infer<typeof Targets>;

/** One person's own numbers. Only ever the signed-in person's. */
export const MyHealth = z.object({
  profile: Profile.nullable(),
  /** Oldest first. */
  weights: z.array(WeightEntry),
  targets: Targets.nullable(),
});
export type MyHealth = z.infer<typeof MyHealth>;
