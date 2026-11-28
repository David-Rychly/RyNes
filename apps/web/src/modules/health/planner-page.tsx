import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { addDays, todayKey } from "@/lib/days";
import { fillMeals, setMeal } from "./actions/meals";
import { fetchDishes, fetchMeals, fetchMyHealth } from "./api";
import { MealPlanner, MealPlannerSkeleton } from "./components/meal-planner";
import { healthModule } from "./module";

export const metadata = { title: "Meal planner · Family App" };

// Not cached: the family edits one plan, so every visit shows the latest.
async function Planner() {
  const user = await getCurrentUser();
  const today = todayKey(new Date());
  const [dishes, meals, { profile }] = await Promise.all([
    fetchDishes(),
    // A week back, so leftovers are recognised, through the end of next week.
    fetchMeals(addDays(today, -7), 21),
    fetchMyHealth(),
  ]);
  return (
    <MealPlanner
      dishes={dishes}
      meals={meals}
      today={today}
      profile={profile}
      canEdit={user.role !== "guest"}
      actions={{ setMeal, fill: fillMeals }}
    />
  );
}

export default function PlannerPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={healthModule}
        back
        title="Meal planner"
        description="One plan for the family. Calories are for one portion."
      />
      <CardBoundary label="Meal planner" title="Couldn't load the meal plan">
        <Suspense fallback={<MealPlannerSkeleton />}>
          <Planner />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
