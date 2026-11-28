"use client";

import { useState } from "react";
import type { Dish, MealSlot } from "@repo/shared/health";
import { toast, Toaster } from "@repo/ui/components/sonner";
import { DishDialog, type DishActions } from "./dish-form";
import { DishList } from "./dish-list";

/** The dish list and the dialog that adds, changes and removes dishes. */
export function DishesBoard({
  dishes,
  canEdit,
  actions,
}: {
  dishes: Dish[];
  canEdit: boolean;
  actions: DishActions;
}) {
  const [dialog, setDialog] = useState<{ open: boolean; dish: Dish | null; slot?: MealSlot }>({
    open: false,
    dish: null,
  });

  return (
    <>
      <DishList
        dishes={dishes}
        onAdd={canEdit ? (slot) => setDialog({ open: true, dish: null, slot }) : undefined}
        onEdit={canEdit ? (dish) => setDialog({ open: true, dish }) : undefined}
      />
      <DishDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        dish={dialog.dish}
        slot={dialog.slot}
        actions={{
          save: async (id, input) => {
            const result = await actions.save(id, input);
            if (result.status === "done") toast.success(id ? "Dish saved" : "Dish added");
            return result;
          },
          remove: async (id) => {
            const result = await actions.remove(id);
            if (result.status === "done") toast("Dish removed");
            return result;
          },
        }}
      />
      <Toaster />
    </>
  );
}
