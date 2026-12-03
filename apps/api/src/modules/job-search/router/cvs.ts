import { Router, type Request } from "express";
import { CvInput } from "@repo/shared/job-search";
import { currentUser } from "../../../core/auth/middleware";
import { parse } from "../../../core/parse";
import { cvsService } from "../service";

export const cvsRouter = Router();

cvsRouter.get("/", async (_req, res) => {
  res.json(await cvsService.list(currentUser(res).id));
});

cvsRouter.post("/", async (req, res) => {
  const input = parse(CvInput, req.body, res);
  if (input) res.status(201).json(await cvsService.create(currentUser(res).id, input));
});

cvsRouter.put("/:id", async (req: Request<{ id: string }>, res) => {
  const input = parse(CvInput, req.body, res);
  if (input) res.json(await cvsService.update(currentUser(res).id, req.params.id, input));
});

cvsRouter.delete("/:id", async (req: Request<{ id: string }>, res) => {
  await cvsService.remove(currentUser(res).id, req.params.id);
  res.status(204).end();
});
