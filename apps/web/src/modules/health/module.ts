import { HeartPulse } from "lucide-react";
import type { ModuleDefinition } from "../types";

export const healthModule = {
  id: "health",
  name: "Health",
  href: "/health",
  icon: HeartPulse,
  summary: "Meals and weight",
} as const satisfies ModuleDefinition;
