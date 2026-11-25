import { GraduationCap } from "lucide-react";
import type { ModuleDefinition } from "../types";

export const interviewModule = {
  id: "interview",
  name: "Interview prep",
  href: "/interview",
  icon: GraduationCap,
  summary: "Frontend questions with answers",
  adminOnly: true,
} as const satisfies ModuleDefinition;
