import { Router, type ErrorRequestHandler } from "express";
import { FitnessError } from "../service";
import { exercisesRouter } from "./exercises";
import { templatesRouter } from "./templates";
import { workoutsRouter } from "./workouts";

// Mounted at /api/fitness, behind `authenticate`. Guests can only look.
export const fitnessRouter = Router();

fitnessRouter.use("/exercises", exercisesRouter);
fitnessRouter.use("/templates", templatesRouter);
fitnessRouter.use("/workouts", workoutsRouter);

const fitnessErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof FitnessError)) return next(err);
  res.status(err.status).json({ error: err.message });
};
fitnessRouter.use(fitnessErrors);
