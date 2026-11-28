import { getCurrentUser } from "@/core/auth/session";
import { todayKey } from "@/lib/days";
import type { DashboardCard } from "../types";
import { fetchMeals, fetchMyHealth } from "./api";
import { TodayMealsCard } from "./components/today-meals-card";
import { isFastDay } from "./lib";
import { healthModule } from "./module";

// Today's meals only: the home page may be seen over a shoulder, so no weight here.
async function HealthDashboardCard() {
  await getCurrentUser();
  const today = todayKey(new Date());
  const [meals, { profile }] = await Promise.all([fetchMeals(today, 1), fetchMyHealth()]);
  return (
    <TodayMealsCard
      label={healthModule.name}
      href={healthModule.href}
      linkLabel={`Open ${healthModule.name}`}
      meals={meals}
      fast={isFastDay(today, profile)}
    />
  );
}

export const healthDashboardCard: DashboardCard = {
  module: healthModule,
  Card: HealthDashboardCard,
  skeletonRows: 3,
};
