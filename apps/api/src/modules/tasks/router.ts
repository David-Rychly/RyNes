import { Router, type ErrorRequestHandler, type Request } from "express";
import { SetTaskStatus, TaskInput } from "@repo/shared/tasks";
import { currentUser, requireRole } from "../../core/auth/middleware";
import { TaskError, tasksService } from "./service";

// Mounted at /api/tasks, behind `authenticate`. Everyone signed in can read; guests can't change anything.
export const tasksRouter = Router();

const familyOnly = requireRole("admin", "member");

tasksRouter.get("/items", async (_req, res) => {
  res.json(await tasksService.list());
});

/** Who tasks can be given to. */
tasksRouter.get("/people", async (_req, res) => {
  res.json(await tasksService.people());
});

/** Streak and last-7-days numbers for the household and each person. */
tasksRouter.get("/stats", async (_req, res) => {
  res.json(await tasksService.stats());
});

tasksRouter.post("/items", familyOnly, async (req, res) => {
  const parsed = TaskInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid body" });
    return;
  }
  res.status(201).json(await tasksService.create(parsed.data, currentUser(res).id));
});

tasksRouter.put("/items/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  const parsed = TaskInput.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid body" });
    return;
  }
  res.json(await tasksService.update(req.params.id, parsed.data, currentUser(res).id));
});

tasksRouter.put("/items/:id/status", familyOnly, async (req: Request<{ id: string }>, res) => {
  const parsed = SetTaskStatus.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid body" });
    return;
  }
  res.json(await tasksService.setStatus(req.params.id, parsed.data.status, currentUser(res).id));
});

tasksRouter.delete("/items/:id", familyOnly, async (req: Request<{ id: string }>, res) => {
  await tasksService.remove(req.params.id);
  res.status(204).end();
});

const taskErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof TaskError)) return next(err);
  res.status(err.status).json({ error: err.message });
};
tasksRouter.use(taskErrors);
