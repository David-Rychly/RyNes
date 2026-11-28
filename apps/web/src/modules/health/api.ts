import "server-only";
import { cache } from "react";
import { DishList, MealPlan, MyHealth } from "@repo/shared/health";
import { apiFetch } from "@/lib/api";

async function get(path: string): Promise<unknown> {
  const res = await apiFetch(`/api/health${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

/** Every dish that can be planned. */
export const fetchDishes = async () => DishList.parse(await get("/dishes"));

/** The family's plan for `days` days starting `from`. */
export const fetchMeals = async (from: string, days: number) =>
  MealPlan.parse(await get(`/meals?from=${from}&days=${days}`));

/** The signed-in person's own numbers. Asked once per page, however many cards use it. */
export const fetchMyHealth = cache(async () => MyHealth.parse(await get("/me")));
