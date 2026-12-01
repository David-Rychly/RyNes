import { Router, type Request } from "express";
import { ExerciseInput } from "@repo/shared/fitness";
import { currentUser } from "../../../core/auth/middleware";
import { exercisesService, historyService } from "../service";
import { familyOnly, parse } from "./common";

export const exercisesRouter = Router();

exercisesRouter.get("/", async (_req, res) => {
  res.json(await exercisesService.list());
});

exercisesRouter.get("/:id", async (req: Request<{ id: string }>, res) => {
  res.json(await exercisesService.find(req.params.id));
});

/** Every time the person did it, oldest first. */
exercisesRouter.get("/:id/history", async (req: Request<{ id: string }>, res) => {
  res.json(await historyService.exercise(req.params.id, currentUser(res).id));
});

exercisesRouter.post("/", familyOnly, async (req, res) => {
  const input = parse(ExerciseInput, req.body, res);
  if (input) res.status(201).json(await exercisesService.create(input, currentUser(res).id));
});

exercisesRouter.put("/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  const input = parse(ExerciseInput, req.body, res);
  if (input) res.json(await exercisesService.update(req.params.id, input));
});

exercisesRouter.delete("/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  await exercisesService.remove(req.params.id);
  res.status(204).end();
});
