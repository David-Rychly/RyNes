import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { CardBoundary } from "@/components/states/card-boundary";
import { getCurrentUser } from "@/core/auth/session";
import { removeDish, saveDish } from "./actions/dishes";
import { fetchDishes } from "./api";
import { DishesBoard } from "./components/dishes-board";
import { DishListSkeleton } from "./components/dish-list";
import { healthModule } from "./module";

export const metadata = { title: "Dishes · Family App" };

// Not cached: every visit shows the latest list.
async function Dishes() {
  const [user, dishes] = await Promise.all([getCurrentUser(), fetchDishes()]);
  return (
    <DishesBoard
      dishes={dishes}
      canEdit={user.role !== "guest"}
      actions={{ save: saveDish, remove: removeDish }}
    />
  );
}

export default function DishesPage() {
  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        module={healthModule}
        back
        title="Dishes"
        description="What the meal planner offers."
      />
      <CardBoundary label="Dishes" title="Couldn't load the dishes">
        <Suspense fallback={<DishListSkeleton />}>
          <Dishes />
        </Suspense>
      </CardBoundary>
    </section>
  );
}
