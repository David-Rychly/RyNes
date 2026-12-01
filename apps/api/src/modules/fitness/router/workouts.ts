import { Router } from "express";
import { WorkoutInput } from "@repo/shared/fitness";
import { currentUser } from "../../../core/auth/middleware";
import { workoutsService } from "../service";
import { familyOnly, parse } from "./common";

// Each person's own workouts. A workout is logged on the phone and sent once, when it's finished.
export const workoutsRouter = Router();

workoutsRouter.get("/last", async (_req, res) => {
  res.json(await workoutsService.lastSets(currentUser(res).id));
});

workoutsRouter.post("/", familyOnly, async (req, res) => {
  const input = parse(WorkoutInput, req.body, res);
  if (input) res.status(201).json(await workoutsService.create(input, currentUser(res).id));
});
