"use client";

import { useState } from "react";
import type { Dish, MealSlot, PlannedMeal, Profile } from "@repo/shared/health";
import { Toaster } from "@repo/ui/components/sonner";
import { Tabs, TabsContent } from "@repo/ui/components/tabs";
import { addDays } from "@/lib/days";
import { dayName, daysFrom, indexPlan, isFastDay, mealKey } from "../../lib";
import { DishPicker } from "../dish-picker";
import { DayCard } from "./day-card";
import { PlannerHeader } from "./planner-header";
import { usePlanner, type PlannerActions } from "./use-planner";

/** The family's meals for this week and next, a day per card, starting today. */
export function MealPlanner({
  dishes,
  meals,
  today,
  profile,
  canEdit,
  actions,
  initialWeek = 0,
}: {
  dishes: Dish[];
  /** From a week back, so leftovers are recognised, to the end of next week. */
  meals: PlannedMeal[];
  today: string;
  /** The viewer's own numbers, for the daily target and fast day. */
  profile: Profile | null;
  canEdit: boolean;
  actions: PlannerActions;
  initialWeek?: 0 | 1;
}) {
  const [week, setWeek] = useState(String(initialWeek));
  const [picking, setPicking] = useState<{ day: string; slot: MealSlot } | null>(null);
  const { shown, choose, fill, filling } = usePlanner(meals, actions);
  const plan = indexPlan(shown);
  const from = addDays(today, Number(week) * 7);

  return (
    <Tabs value={week} onValueChange={setWeek} className="gap-stack">
      <PlannerHeader filling={filling} onFill={canEdit ? () => fill(from, 7) : undefined} />
      <TabsContent
        value={week}
        className="grid grid-cols-1 items-start gap-stack md:grid-cols-2 xl:grid-cols-3"
      >
        {daysFrom(from, 7).map((day, index) => (
          <DayCard
            key={day}
            day={day}
            today={today}
            plan={plan}
            target={profile?.dailyKcal ?? null}
            fast={isFastDay(day, profile)}
            main={index === 0}
            onPick={canEdit ? (slot) => setPicking({ day, slot }) : undefined}
          />
        ))}
      </TabsContent>
      <DishPicker
        meal={picking && { slot: picking.slot, day: dayName(picking.day, today) }}
        dishes={dishes}
        currentId={picking ? plan.get(mealKey(picking.day, picking.slot))?.id : undefined}
        onClose={() => setPicking(null)}
        onChoose={(dish) => {
          if (picking) choose(picking.day, picking.slot, dish);
          setPicking(null);
        }}
      />
      <Toaster />
    </Tabs>
  );
}
