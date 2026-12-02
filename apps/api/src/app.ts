import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { authenticate } from "./core/auth/middleware";
import { authRouter } from "./core/auth/router";
import { familyRouter } from "./core/family/router";
import { notificationsRouter } from "./core/notifications/router";
import { usersRouter } from "./core/users/router";
import { MODULE_ROUTERS } from "./modules/registry";

export function createApp() {
  const app = express();

  // Comma-separated list of allowed origins: the web app and, in development, Storybook.
  const origins = (process.env.CORS_ORIGIN ?? "http://localhost:3000,http://localhost:6006")
    .split(",")
    .map((o) => o.trim());
  app.use(cors({ origin: origins }));
  app.use(express.json());

  // Public: signing in.
  app.use("/api/auth", authRouter);

  // Everything else under /api needs a signed-in user (job routes check CRON_SECRET instead).
  app.use("/api", authenticate);

  // Core: what every module builds on.
  app.use("/api/family", familyRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/notifications", notificationsRouter);

  // Modules: each owns /api/<id>.
  for (const { id, router } of MODULE_ROUTERS) app.use(`/api/${id}`, router);

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  };
  app.use(errorHandler);

  return app;
}
