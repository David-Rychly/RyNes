"use client";

import type { Dish, MealSlot } from "@repo/shared/health";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { SLOT_LABEL } from "../../constants";
import { PickerList } from "./picker-list";

/** Chooses the dish for one meal. Open while `meal` is set; the list is mounted fresh each time. */
export function DishPicker({
  meal,
  dishes,
  currentId,
  onChoose,
  onClose,
}: {
  meal: { slot: MealSlot; day: string } | null;
  dishes: Dish[];
  currentId: string | undefined;
  onChoose: (dish: Dish | null) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={meal !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        {meal ? (
          <>
            <DialogHeader>
              <DialogTitle>{SLOT_LABEL[meal.slot]}</DialogTitle>
              <DialogDescription>{meal.day}. One portion each.</DialogDescription>
            </DialogHeader>
            <PickerList
              dishes={dishes.filter((d) => d.slots.includes(meal.slot))}
              currentId={currentId}
              onChoose={onChoose}
            />
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
