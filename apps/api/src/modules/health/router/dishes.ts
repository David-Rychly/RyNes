import { Router, type Request } from "express";
import { DishInput } from "@repo/shared/health";
import { currentUser } from "../../../core/auth/middleware";
import { dishesService } from "../service";
import { familyOnly, parse } from "./common";

export const dishesRouter = Router();

dishesRouter.get("/", async (_req, res) => {
  res.json(await dishesService.list());
});

dishesRouter.post("/", familyOnly, async (req, res) => {
  const input = parse(DishInput, req.body, res);
  if (input) res.status(201).json(await dishesService.create(input, currentUser(res).id));
});

dishesRouter.put("/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  const input = parse(DishInput, req.body, res);
  if (input) res.json(await dishesService.update(req.params.id, input));
});

dishesRouter.delete("/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  await dishesService.remove(req.params.id);
  res.status(204).end();
});
