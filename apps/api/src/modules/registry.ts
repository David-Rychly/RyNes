import type { Router } from "express";
import { fuelRouter } from "./fuel/router";
import { tasksRouter } from "./tasks/router";

// Every module's router, mounted at /api/<id>. Adding a module: one import and one entry here.
export const MODULE_ROUTERS: readonly { id: string; router: Router }[] = [
  { id: "fuel", router: fuelRouter },
  { id: "tasks", router: tasksRouter },
];
