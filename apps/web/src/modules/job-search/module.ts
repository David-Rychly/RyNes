import { BriefcaseBusiness } from "lucide-react";
import type { ModuleDefinition } from "../types";

export const jobSearchModule = {
  id: "job-search",
  name: "Job search",
  href: "/job-search",
  icon: BriefcaseBusiness,
  summary: "Applications, follow-ups and CV versions",
  adminOnly: true,
} as const satisfies ModuleDefinition;
