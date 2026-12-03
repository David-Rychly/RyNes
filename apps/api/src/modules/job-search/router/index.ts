import { Router, type ErrorRequestHandler } from "express";
import { requireRole } from "../../../core/auth/middleware";
import { JobSearchError } from "../service";
import { applicationsRouter } from "./applications";
import { cvsRouter } from "./cvs";

// Mounted at /api/job-search, behind `authenticate`. Admins only, like the module's pages, and each person only
// ever sees their own applications and CV versions.
export const jobSearchRouter = Router();

jobSearchRouter.use(requireRole("admin"));
jobSearchRouter.use("/applications", applicationsRouter);
jobSearchRouter.use("/cvs", cvsRouter);

const jobSearchErrors: ErrorRequestHandler = (err, _req, res, next) => {
  if (!(err instanceof JobSearchError)) return next(err);
  res.status(err.status).json({ error: err.message });
};
jobSearchRouter.use(jobSearchErrors);
