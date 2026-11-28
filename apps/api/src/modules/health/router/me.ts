import { Router, type Request } from "express";
import { DayKey } from "@repo/shared/days";
import { ProfileInput, WeightInput } from "@repo/shared/health";
import { currentUser } from "../../../core/auth/middleware";
import { meService } from "../service";
import { familyOnly, parse } from "./common";

// Always the signed-in person's own data: there is no id in these URLs, so nobody can ask for someone else's.
export const meRouter = Router();

meRouter.get("/", async (_req, res) => {
  res.json(await meService.get(currentUser(res).id));
});

meRouter.put("/profile", familyOnly, async (req, res) => {
  const input = parse(ProfileInput, req.body, res);
  if (!input) return;
  await meService.saveProfile(currentUser(res).id, input);
  res.status(204).end();
});

meRouter.put("/weights/:day", familyOnly, async (req: Request<{ day: string }>, res) => {
  const day = parse(DayKey, req.params.day, res);
  if (!day) return;
  const body = parse(WeightInput, req.body, res);
  if (!body) return;
  await meService.saveWeight(currentUser(res).id, day, body.kg);
  res.status(204).end();
});

meRouter.delete("/weights/:day", familyOnly, async (req: Request<{ day: string }>, res) => {
  const day = parse(DayKey, req.params.day, res);
  if (!day) return;
  await meService.removeWeight(currentUser(res).id, day);
  res.status(204).end();
});
