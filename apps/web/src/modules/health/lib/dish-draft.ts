import { z } from "zod";
import { DishInput, type Dish, type MealSlot, type Prep } from "@repo/shared/health";

/** The dish form's fields: numbers stay text while being typed. */
export type DishDraft = {
  name: string;
  slots: MealSlot[];
  kcal: string;
  proteinG: string;
  prep: Prep;
  portions: string;
  notes: string;
};

/** The fields of `dish`, or of a new quick dish for the meal being looked at. */
export const toDishDraft = (dish: Dish | null, slot: MealSlot = "dinner"): DishDraft =>
  dish
    ? {
        ...dish,
        kcal: String(dish.kcal),
        proteinG: String(dish.proteinG),
        portions: String(dish.prep === "batch" ? dish.portions : 2),
      }
    : { name: "", slots: [slot], kcal: "", proteinG: "", prep: "quick", portions: "2", notes: "" };

/** A whole number as typed; empty counts as 0, so the range check says what's wrong. */
const typedInt = z.string().transform((text) => Math.round(Number(text)));

/**
 * The dish form: numbers stay text while typed, and a quick dish covers one day. What it outputs
 * is a `DishInput`. Every field is checked in the first step, so all their errors show at once.
 */
export const DishDraftSchema = z
  .object({
    name: DishInput.shape.name,
    slots: DishInput.shape.slots,
    kcal: typedInt.pipe(DishInput.shape.kcal),
    proteinG: typedInt.pipe(DishInput.shape.proteinG),
    prep: DishInput.shape.prep,
    portions: typedInt,
    notes: DishInput.shape.notes,
  })
  .transform((d) => ({ ...d, portions: d.prep === "batch" ? d.portions : 1 }))
  .pipe(DishInput);
