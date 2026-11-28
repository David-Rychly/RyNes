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

/** What to send, or the first thing to fix. */
export const parseDish = (draft: DishDraft) =>
  DishInput.safeParse({
    ...draft,
    kcal: Math.round(Number(draft.kcal)),
    proteinG: Math.round(Number(draft.proteinG)),
    portions: draft.prep === "batch" ? Math.round(Number(draft.portions)) : 1,
  });
