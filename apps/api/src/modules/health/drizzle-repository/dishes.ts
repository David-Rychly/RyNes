import { and, asc, eq, gte, isNull } from "drizzle-orm";
import type { Dish } from "@repo/shared/health";
import { getDb } from "../../../core/db";
import type { DishRepository } from "../repository";
import { healthDishes, healthMeals } from "../schema";

export function toDish(row: typeof healthDishes.$inferSelect): Dish {
  const { id, name, slots, kcal, proteinG, prep, portions, notes } = row;
  return { id, name, slots, kcal, proteinG, prep, portions, notes };
}

// Ids come from the URL or the browser; a malformed one would make Postgres throw instead of finding nothing.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const present = (id: string) => and(eq(healthDishes.id, id), isNull(healthDishes.removedAt));

export const drizzleDishRepository: DishRepository = {
  async list() {
    const rows = await getDb()
      .select()
      .from(healthDishes)
      .where(isNull(healthDishes.removedAt))
      .orderBy(asc(healthDishes.name));
    return rows.map(toDish);
  },

  async find(id) {
    if (!UUID.test(id)) return undefined;
    const [row] = await getDb().select().from(healthDishes).where(present(id));
    return row && toDish(row);
  },

  async create(input, userId) {
    const [row] = await getDb()
      .insert(healthDishes)
      .values({ ...input, createdBy: userId })
      .returning();
    return toDish(row!);
  },

  async update(id, input) {
    if (!UUID.test(id)) return undefined;
    const [row] = await getDb()
      .update(healthDishes)
      .set({ ...input, updatedAt: new Date() })
      .where(present(id))
      .returning();
    return row && toDish(row);
  },

  async remove(id, fromDay) {
    if (!UUID.test(id)) return false;
    return getDb().transaction(async (tx) => {
      const removed = await tx
        .update(healthDishes)
        .set({ removedAt: new Date() })
        .where(present(id))
        .returning({ id: healthDishes.id });
      if (removed.length === 0) return false;
      await tx
        .delete(healthMeals)
        .where(and(eq(healthMeals.dishId, id), gte(healthMeals.day, fromDay)));
      return true;
    });
  },
};
