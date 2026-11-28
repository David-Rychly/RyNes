import { and, asc, between, eq } from "drizzle-orm";
import { getDb } from "../../../core/db";
import type { MealRepository } from "../repository";
import { healthDishes, healthMeals } from "../schema";
import { toDish } from "./dishes";

export const drizzleMealRepository: MealRepository = {
  async list(from, to) {
    const rows = await getDb()
      .select()
      .from(healthMeals)
      .innerJoin(healthDishes, eq(healthMeals.dishId, healthDishes.id))
      .where(between(healthMeals.day, from, to))
      // Enum order: breakfast, lunch, dinner.
      .orderBy(asc(healthMeals.day), asc(healthMeals.slot));
    return rows.map((r) => ({
      day: r.health_meals.day,
      slot: r.health_meals.slot,
      dish: toDish(r.health_dishes),
    }));
  },

  async set(choice, userId) {
    const values = { ...choice, updatedBy: userId, updatedAt: new Date() };
    await getDb()
      .insert(healthMeals)
      .values(values)
      .onConflictDoUpdate({ target: [healthMeals.day, healthMeals.slot], set: values });
  },

  async clear(day, slot) {
    await getDb()
      .delete(healthMeals)
      .where(and(eq(healthMeals.day, day), eq(healthMeals.slot, slot)));
  },

  async add(choices, userId) {
    if (choices.length === 0) return 0;
    const added = await getDb()
      .insert(healthMeals)
      .values(choices.map((c) => ({ ...c, updatedBy: userId })))
      .onConflictDoNothing()
      .returning({ day: healthMeals.day });
    return added.length;
  },
};
