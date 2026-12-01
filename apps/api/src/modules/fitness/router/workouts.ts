import { Router, type Request } from "express";
import { WorkoutInput } from "@repo/shared/fitness";
import { currentUser } from "../../../core/auth/middleware";
import { historyService, workoutsService } from "../service";
import { familyOnly, parse } from "./common";

// Each person's own workouts. A workout is logged on the phone and sent once, when it's finished.
export const workoutsRouter = Router();

/** A page of workouts, newest first; `?before=` the `next` of the page before. */
workoutsRouter.get("/", async (req, res) => {
  const before = typeof req.query.before === "string" ? req.query.before : undefined;
  const valid = before && !Number.isNaN(Date.parse(before)) ? before : undefined;
  res.json(await historyService.page(currentUser(res).id, valid));
});

workoutsRouter.get("/overview", async (_req, res) => {
  res.json(await historyService.overview(currentUser(res).id, new Date()));
});

workoutsRouter.get("/last", async (_req, res) => {
  res.json(await workoutsService.lastSets(currentUser(res).id));
});

workoutsRouter.post("/", familyOnly, async (req, res) => {
  const input = parse(WorkoutInput, req.body, res);
  if (input) res.status(201).json(await workoutsService.create(input, currentUser(res).id));
});

workoutsRouter.get("/:id", async (req: Request<{ id: string }>, res) => {
  res.json(await historyService.find(req.params.id, currentUser(res).id));
});

workoutsRouter.delete("/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  await historyService.remove(req.params.id, currentUser(res).id);
  res.status(204).end();
});
