"use server";

import { DayKey } from "@repo/shared/days";
import { FillResult, MealRange, MealSlot, SetMeal } from "@repo/shared/health";
import type { ActionResult, FillActionResult } from "../lib";
import { invalid, send, toResult } from "./send";

/** Plans one meal, or clears it when `dishId` is null. */
export async function setMeal(
  day: string,
  slot: MealSlot,
  dishId: string | null,
): Promise<ActionResult> {
  const on = DayKey.safeParse(day);
  const meal = MealSlot.safeParse(slot);
  const body = SetMeal.safeParse({ dishId });
  if (!on.success || !meal.success || !body.success) return invalid();
  const init = { method: "PUT", body: JSON.stringify(body.data) };
  return toResult(await send(`/meals/${on.data}/${meal.data}`, init));
}

/** Fills the empty meals of a range from the dish list. */
export async function fillMeals(from: string, days: number): Promise<FillActionResult> {
  const range = MealRange.safeParse({ from, days });
  if (!range.success) return invalid();
  const sent = await send("/meals/fill", { method: "POST", body: JSON.stringify(range.data) });
  if (!sent.ok) return { status: "failed", error: sent.error };
  return { status: "done", added: FillResult.parse(sent.body).added };
}
