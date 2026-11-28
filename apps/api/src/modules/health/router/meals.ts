import { Router, type Request } from "express";
import { DayKey } from "@repo/shared/days";
import { MealRange, MealSlot, SetMeal } from "@repo/shared/health";
import { currentUser } from "../../../core/auth/middleware";
import { mealsService } from "../service";
import { familyOnly, parse } from "./common";

export const mealsRouter = Router();

/** The family's plan for `days` days starting `from`. */
mealsRouter.get("/", async (req, res) => {
  const range = parse(MealRange, req.query, res);
  if (range) res.json(await mealsService.list(range.from, range.days));
});

/** Fills the empty meals in a range. */
mealsRouter.post("/fill", familyOnly, async (req, res) => {
  const range = parse(MealRange, req.body, res);
  if (range)
    res.json({ added: await mealsService.fill(range.from, range.days, currentUser(res).id) });
});

mealsRouter.put(
  "/:day/:slot",
  familyOnly,
  async (req: Request<{ day: string; slot: string }>, res) => {
    const day = parse(DayKey, req.params.day, res);
    if (!day) return;
    const slot = parse(MealSlot, req.params.slot, res);
    if (!slot) return;
    const body = parse(SetMeal, req.body, res);
    if (!body) return;
    await mealsService.set(day, slot, body.dishId, currentUser(res).id);
    res.status(204).end();
  },
);
