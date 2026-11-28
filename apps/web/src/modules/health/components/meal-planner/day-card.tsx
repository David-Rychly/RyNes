"use client";

import { useState } from "react";
import type { MealSlot } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { Card, CardHeader, CardTitle, CardDescription, CardAction } from "@repo/ui/components/card";
import { formatDay } from "@/lib/days";
import { SLOTS } from "../../constants";
import { cookNote, dayName, dayTotal, mealKey, type Plan } from "../../lib";
import { FastNote } from "../fast-note";
import { DayTotal } from "./day-total";
import { MealRow } from "./meal-row";

/** One day of the plan. On a fast day the meals stay tucked away unless someone planned them. */
export function DayCard({
  day,
  today,
  plan,
  target,
  fast,
  main,
  onPick,
}: {
  day: string;
  today: string;
  plan: Plan;
  target: number | null;
  fast: boolean;
  main: boolean;
  onPick?: (slot: MealSlot) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const total = dayTotal(plan, day);
  const showMeals = !fast || revealed || total.meals > 0;
  const name = dayName(day, today);

  return (
    <Card variant={main ? "main" : "side"}>
      <CardHeader>
        <CardTitle>
          <h2>{name}</h2>
        </CardTitle>
        {name !== formatDay(day) ? <CardDescription>{formatDay(day)}</CardDescription> : null}
        <CardAction>
          {fast && total.meals === 0 ? null : <DayTotal total={total} target={target} />}
        </CardAction>
      </CardHeader>
      {fast ? (
        <FastNote
          action={
            !showMeals && onPick ? (
              <Button
                variant="link"
                size="sm"
                className="h-auto px-0"
                onClick={() => setRevealed(true)}
              >
                Plan meals anyway
              </Button>
            ) : undefined
          }
        />
      ) : null}
      {showMeals ? (
        <ul>
          {SLOTS.map((slot) => (
            <MealRow
              key={slot}
              day={name}
              slot={slot}
              dish={plan.get(mealKey(day, slot))}
              note={cookNote(plan, day, slot)}
              onPick={onPick ? () => onPick(slot) : undefined}
            />
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
