import { Router, type ErrorRequestHandler } from "express";
import { FitnessError } from "../service";
import { exercisesRouter } from "./exercises";

// Mounted at /api/fitness, behind `authenticate`. The exercise list is shared by the family; guests can only look.
export const fitnessRouter = Router();

fitnessRouter.use("/exercises", exercisesRouter);

const fitnessErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof FitnessError)) return next(err);
  res.status(err.status).json({ error: err.message });
};
fitnessRouter.use(fitnessErrors);
