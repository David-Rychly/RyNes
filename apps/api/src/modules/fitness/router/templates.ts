import { Router, type Request } from "express";
import { TemplateInput } from "@repo/shared/fitness";
import { currentUser } from "../../../core/auth/middleware";
import { templatesService } from "../service";
import { familyOnly, parse } from "./common";

// Everyone in the family can look at any template; only its owner changes it, the rest copy it.
export const templatesRouter = Router();

type ById = Request<{ id: string }>;

templatesRouter.get("/", async (_req, res) => {
  res.json(await templatesService.list());
});

templatesRouter.get("/:id", async (req: ById, res) => {
  res.json(await templatesService.find(req.params.id));
});

templatesRouter.post("/", familyOnly, async (req, res) => {
  const input = parse(TemplateInput, req.body, res);
  if (input) res.status(201).json(await templatesService.create(input, currentUser(res).id));
});

templatesRouter.put("/:id", familyOnly, async (req: ById, res) => {
  const input = parse(TemplateInput, req.body, res);
  if (input) res.json(await templatesService.update(req.params.id, input, currentUser(res).id));
});

templatesRouter.delete("/:id", familyOnly, async (req: ById, res) => {
  await templatesService.remove(req.params.id, currentUser(res).id);
  res.status(204).end();
});

templatesRouter.post("/:id/copy", familyOnly, async (req: ById, res) => {
  res.status(201).json(await templatesService.copy(req.params.id, currentUser(res).id));
});
