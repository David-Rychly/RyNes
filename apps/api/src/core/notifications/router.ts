import { Router } from "express";
import {
  NotificationKind,
  PushSubscriptionInput,
  RemoveSubscription,
  ScheduleNotification,
  SetKindEnabled,
} from "@repo/shared/notifications";
import { currentUser } from "../auth/middleware";
import { parse } from "../parse";
import { notificationsService as service } from "./service";

// Mounted at /api/notifications, behind `authenticate`. Everything is about the signed-in person's own devices
// and settings.
export const notificationsRouter = Router();

notificationsRouter.get("/", async (_req, res) => {
  res.json(await service.settings(currentUser(res).id));
});

notificationsRouter.post("/subscriptions", async (req, res) => {
  const input = parse(PushSubscriptionInput, req.body, res);
  if (!input) return;
  await service.subscribe(currentUser(res).id, input);
  res.status(204).end();
});

notificationsRouter.delete("/subscriptions", async (req, res) => {
  const input = parse(RemoveSubscription, req.body, res);
  if (!input) return;
  await service.unsubscribe(currentUser(res).id, input.endpoint);
  res.status(204).end();
});

notificationsRouter.put("/kinds/:kind", async (req, res) => {
  const kind = NotificationKind.safeParse(req.params.kind);
  const input = parse(SetKindEnabled, req.body, res);
  if (!input) return;
  if (!kind.success) {
    res.status(404).json({ error: "There's no such notification." });
    return;
  }
  await service.setEnabled(currentUser(res).id, kind.data, input.enabled);
  res.status(204).end();
});

notificationsRouter.post("/test", async (_req, res) => {
  res.json({ sent: await service.test(currentUser(res).id) });
});

notificationsRouter.put("/scheduled", async (req, res) => {
  const input = parse(ScheduleNotification, req.body, res);
  if (!input) return;
  res.json(await service.schedule(currentUser(res).id, input));
});

notificationsRouter.delete("/scheduled/:tag", async (req, res) => {
  await service.cancel(currentUser(res).id, req.params.tag);
  res.status(204).end();
});
