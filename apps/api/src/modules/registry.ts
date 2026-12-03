import type { Router } from "express";
import { fitnessRouter } from "./fitness/router";
import { fuelRouter } from "./fuel/router";
import { healthRouter } from "./health/router";
import { jobSearchRouter } from "./job-search/router";
import { tasksRouter } from "./tasks/router";

// Every module's router, mounted at /api/<id>. Adding a module: one import and one entry here.
export const MODULE_ROUTERS: readonly { id: string; router: Router }[] = [
  { id: "fitness", router: fitnessRouter },
  { id: "fuel", router: fuelRouter },
  { id: "health", router: healthRouter },
  { id: "job-search", router: jobSearchRouter },
  { id: "tasks", router: tasksRouter },
];
