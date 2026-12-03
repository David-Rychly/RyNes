import { House } from "lucide-react";
import { fitnessModule } from "./fitness/module";
import { fuelModule } from "./fuel/module";
import { healthModule } from "./health/module";
import { interviewModule } from "./interview/module";
import { jobSearchModule } from "./job-search/module";
import { tasksModule } from "./tasks/module";
import type { ModuleDefinition } from "./types";

// Every module, in menu order. Adding a module: one import and one entry here.
export const MODULES = [
  tasksModule,
  healthModule,
  fitnessModule,
  fuelModule,
  interviewModule,
  jobSearchModule,
] as const satisfies readonly ModuleDefinition[];

export type ModuleId = (typeof MODULES)[number]["id"];

/** Home is core, not a module, but sits first in the menu. */
const HOME: ModuleDefinition = {
  id: "home",
  name: "Home",
  href: "/",
  icon: House,
  summary: "Dashboard",
};

export const MENU_ITEMS: readonly ModuleDefinition[] = [HOME, ...MODULES];

/** The menu as one person sees it: admin-only modules only for admins. */
export const menuItemsFor = (isAdmin: boolean): readonly ModuleDefinition[] =>
  MENU_ITEMS.filter((item) => isAdmin || !item.adminOnly);

/** Where admin-only modules live, for the proxy's role check. */
export const ADMIN_ONLY_HREFS: readonly string[] = MENU_ITEMS.filter((item) => item.adminOnly).map(
  (item) => item.href,
);
