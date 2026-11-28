import { useOptimistic, useTransition } from "react";
import type { Dish, MealSlot, PlannedMeal } from "@repo/shared/health";
import { toast } from "@repo/ui/components/sonner";
import type { ActionResult, FillActionResult } from "../../lib";

export type PlannerActions = {
  setMeal: (day: string, slot: MealSlot, dishId: string | null) => Promise<ActionResult>;
  fill: (from: string, days: number) => Promise<FillActionResult>;
};

type Change = { day: string; slot: MealSlot; dish: Dish | null };

/** The plan as it's shown: a choice appears at once, and the server's answer then refreshes the page. */
export function usePlanner(meals: PlannedMeal[], actions: PlannerActions) {
  const [shown, showChange] = useOptimistic(meals, (state, { day, slot, dish }: Change) => {
    const others = state.filter((m) => m.day !== day || m.slot !== slot);
    return dish ? [...others, { day, slot, dish }] : others;
  });
  const [, startChoosing] = useTransition();
  const [filling, startFilling] = useTransition();

  function choose(day: string, slot: MealSlot, dish: Dish | null) {
    startChoosing(async () => {
      showChange({ day, slot, dish });
      const result = await actions.setMeal(day, slot, dish?.id ?? null);
      if (result.status === "failed") toast.error(result.error);
    });
  }

  function fill(from: string, days: number) {
    startFilling(async () => {
      const result = await actions.fill(from, days);
      if (result.status === "failed") toast.error(result.error);
      else if (result.added === 0) toast("Nothing to fill. Every meal has a dish.");
      else toast.success(`Added ${result.added} ${result.added === 1 ? "meal" : "meals"}`);
    });
  }

  return { shown, choose, fill, filling };
}
