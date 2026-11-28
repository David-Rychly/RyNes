"use client";

import { useState } from "react";
import { Plus, Utensils } from "lucide-react";
import type { Dish, MealSlot } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { Card } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/components/tabs";
import { SLOT_LABEL, SLOTS } from "../../constants";
import { DishRow } from "./dish-row";

/** The dishes for each meal. Without `onAdd` and `onEdit` it can only be read. */
export function DishList({
  dishes,
  onAdd,
  onEdit,
  initialSlot = "breakfast",
}: {
  dishes: Dish[];
  onAdd?: (slot: MealSlot) => void;
  onEdit?: (dish: Dish) => void;
  initialSlot?: MealSlot;
}) {
  const [slot, setSlot] = useState<MealSlot>(initialSlot);
  const shown = dishes.filter((d) => d.slots.includes(slot));
  const add = onAdd ? (
    <Button size="sm" onClick={() => onAdd(slot)}>
      <Plus strokeWidth={1.75} />
      Add dish
    </Button>
  ) : null;

  return (
    <Tabs value={slot} onValueChange={(v) => setSlot(v as MealSlot)} className="max-w-4xl gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList aria-label="Meal">
          {SLOTS.map((s) => (
            <TabsTrigger key={s} value={s} className="px-3">
              {SLOT_LABEL[s]}
              <span className="type-num text-muted-foreground">
                {dishes.filter((d) => d.slots.includes(s)).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {shown.length > 0 ? add : null}
      </div>
      <TabsContent value={slot}>
        <Card className="gap-0 overflow-hidden p-0">
          {shown.length === 0 ? (
            <EmptyState
              className="p-card"
              icon={<Utensils />}
              title={`No dishes for ${SLOT_LABEL[slot].toLowerCase()} yet`}
              description="Add what you like to eat, and it shows up in the planner."
              action={add ?? undefined}
            />
          ) : (
            <ul>
              {shown.map((dish) => (
                <DishRow
                  key={dish.id}
                  dish={dish}
                  onEdit={onEdit ? () => onEdit(dish) : undefined}
                />
              ))}
            </ul>
          )}
        </Card>
      </TabsContent>
    </Tabs>
  );
}
