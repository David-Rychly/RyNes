import { Utensils } from "lucide-react";
import type { PlannedMeal } from "@repo/shared/health";
import { EmptyState } from "@repo/ui/components/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { SLOT_LABEL } from "../constants";
import { formatKcal } from "../lib";
import { FastNote } from "./fast-note";

/** Today's three meals, on the home page and on Health. */
export function TodayMealsCard({
  label,
  href,
  linkLabel,
  meals,
  fast,
}: {
  label: string;
  href: string;
  linkLabel: string;
  /** Today's meals, in the order of the day. */
  meals: PlannedMeal[];
  /** The viewer's fast day. */
  fast: boolean;
}) {
  const kcal = meals.reduce((sum, m) => sum + m.dish.kcal, 0);

  return (
    <StatCard label={label} href={href} linkLabel={linkLabel} variant="side">
      {fast ? <FastNote /> : null}
      {meals.length > 0 ? (
        <>
          <ul>
            {meals.map((m) => (
              <li key={m.slot} className="flex flex-col border-t py-row first:border-t-0">
                <span className="type-small text-muted-foreground">{SLOT_LABEL[m.slot]}</span>
                <span>{m.dish.name}</span>
              </li>
            ))}
          </ul>
          <p className="type-small type-num mt-auto text-muted-foreground">
            {formatKcal(kcal)} planned today
          </p>
        </>
      ) : fast ? null : (
        <EmptyState
          icon={<Utensils />}
          title="Nothing planned today"
          description="Pick meals in the meal planner."
        />
      )}
    </StatCard>
  );
}
