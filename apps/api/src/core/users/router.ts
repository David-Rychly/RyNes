import { Router, type ErrorRequestHandler } from "express";
import { CreateUser, SetPassword } from "@repo/shared/auth";
import { currentUser, requireRole } from "../auth/middleware";
import { UserError, usersService } from "./service";

// Mounted at /api/users, behind `authenticate`. Managing accounts is for admins only.
export const usersRouter = Router();

usersRouter.use(requireRole("admin"));

usersRouter.get("/", async (_req, res) => {
  res.json(await usersService.list());
});

usersRouter.post("/", async (req, res) => {
  const parsed = CreateUser.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid body" });
    return;
  }
  res.status(201).json(await usersService.create(parsed.data));
});

usersRouter.put("/:id/password", async (req, res) => {
  const parsed = SetPassword.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid body" });
    return;
  }
  await usersService.setPassword(req.params.id, parsed.data.password);
  res.status(204).end();
});

usersRouter.delete("/:id", async (req, res) => {
  await usersService.remove(req.params.id, currentUser(res).id);
  res.status(204).end();
});

const userErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof UserError)) return next(err);
  res.status(err.status).json({ error: err.message });
};
usersRouter.use(userErrors);
