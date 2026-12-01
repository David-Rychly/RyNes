import { Dumbbell } from "lucide-react";
import type { ModuleDefinition } from "../types";

export const fitnessModule = {
  id: "fitness",
  name: "Fitness",
  href: "/fitness",
  icon: Dumbbell,
  summary: "Workouts and progress",
} as const satisfies ModuleDefinition;
