import { Suspense } from "react";
import { SkeletonCard } from "@repo/ui/components/skeleton";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { todayKey } from "@/lib/days";
import { removeWeight, saveProfile, saveWeight } from "./actions/me";
import { fetchMeals, fetchMyHealth } from "./api";
import { MyHealth, MyHealthSkeleton } from "./components/my-health";
import { SubpageLinks } from "@/components/subpage-links";
import { TodayMealsCard } from "./components/today-meals-card";
import { SUBPAGES } from "./constants";
import { isFastDay } from "./lib";
import { healthModule } from "./module";

export const metadata = { title: `${healthModule.name} · Family App` };

// Not cached: personal numbers and today's meals. Server actions refresh both after a change.

async function Personal() {
  const user = await getCurrentUser();
  // Guests have no numbers of their own.
  if (user.role === "guest") return null;
  const health = await fetchMyHealth();
  return (
    <MyHealth
      health={health}
      today={todayKey(new Date())}
      actions={{ saveProfile, saveWeight, removeWeight }}
    />
  );
}

async function Today() {
  // Reading the session first: the date may only be read once the request is being rendered.
  await getCurrentUser();
  const today = todayKey(new Date());
  const [meals, { profile }] = await Promise.all([fetchMeals(today, 1), fetchMyHealth()]);
  return (
    <TodayMealsCard
      label="Today's meals"
      href="/health/planner"
      linkLabel="Open the meal planner"
      meals={meals}
      fast={isFastDay(today, profile)}
    />
  );
}

export default function HealthPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader module={healthModule} title={healthModule.name} />
      <div className="flex flex-col gap-stack">
        <SubpageLinks label="Health pages" links={SUBPAGES} />
        <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-stack">
            <CardBoundary label="Weight" title="Couldn't load your numbers">
              <Suspense fallback={<MyHealthSkeleton />}>
                <Personal />
              </Suspense>
            </CardBoundary>
          </div>
          <CardBoundary label="Today's meals" title="Couldn't load today's meals">
            <Suspense fallback={<SkeletonCard rows={3} />}>
              <Today />
            </Suspense>
          </CardBoundary>
        </div>
      </div>
    </section>
  );
}
