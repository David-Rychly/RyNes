import { ListChecks } from "lucide-react";
import type { ModuleDefinition } from "../types";

export const tasksModule = {
  id: "tasks",
  name: "Home tasks",
  href: "/tasks",
  icon: ListChecks,
  summary: "Chores, fixes and the streak",
} as const satisfies ModuleDefinition;
