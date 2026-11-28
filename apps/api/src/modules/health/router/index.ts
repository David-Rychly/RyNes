import { Router, type ErrorRequestHandler } from "express";
import { HealthError } from "../service";
import { dishesRouter } from "./dishes";
import { mealsRouter } from "./meals";
import { meRouter } from "./me";

// Mounted at /api/health, behind `authenticate`. Everyone signed in sees the dishes and the plan; guests can't
// change anything. /me is private to the person asking.
export const healthRouter = Router();

healthRouter.use("/dishes", dishesRouter);
healthRouter.use("/meals", mealsRouter);
healthRouter.use("/me", meRouter);

const healthErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof HealthError)) return next(err);
  res.status(err.status).json({ error: err.message });
};
healthRouter.use(healthErrors);
