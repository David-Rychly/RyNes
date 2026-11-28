"use client";

import type { Dish, MealSlot } from "@repo/shared/health";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import { DishForm, type DishActions } from "./dish-form";

/** Adds a dish (`dish` null) or edits one. The form is mounted only while open, so it starts clean every time. */
export function DishDialog({
  open,
  onOpenChange,
  dish,
  slot,
  actions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dish: Dish | null;
  slot?: MealSlot;
  actions: DishActions;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        {open ? (
          <DishForm
            key={dish?.id ?? "new"}
            dish={dish}
            slot={slot}
            actions={actions}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
