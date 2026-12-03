import { Router, type Request } from "express";
import { ApplicationInput } from "@repo/shared/job-search";
import { currentUser } from "../../../core/auth/middleware";
import { parse } from "../../../core/parse";
import { applicationsService } from "../service";

export const applicationsRouter = Router();

applicationsRouter.get("/", async (_req, res) => {
  res.json(await applicationsService.list(currentUser(res).id));
});

applicationsRouter.get("/:id", async (req: Request<{ id: string }>, res) => {
  res.json(await applicationsService.get(currentUser(res).id, req.params.id));
});

applicationsRouter.post("/", async (req, res) => {
  const input = parse(ApplicationInput, req.body, res);
  if (input) res.status(201).json(await applicationsService.create(currentUser(res).id, input));
});

applicationsRouter.put("/:id", async (req: Request<{ id: string }>, res) => {
  const input = parse(ApplicationInput, req.body, res);
  if (input) res.json(await applicationsService.update(currentUser(res).id, req.params.id, input));
});

applicationsRouter.delete("/:id", async (req: Request<{ id: string }>, res) => {
  await applicationsService.remove(currentUser(res).id, req.params.id);
  res.status(204).end();
});
