import { CookingPot, Zap } from "lucide-react";
import type { Dish } from "@repo/shared/health";
import { Badge } from "@repo/ui/components/badge";
import { formatKcal } from "../lib";

/** Calories, protein and how much cooking, under a dish's name. */
export function DishMeta({ dish }: { dish: Dish }) {
  const batch = dish.prep === "batch";
  const Icon = batch ? CookingPot : Zap;

  return (
    <span className="type-small flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
      <span className="type-num">
        {formatKcal(dish.kcal)}, {dish.proteinG} g protein
      </span>
      <Badge variant="secondary">
        <Icon aria-hidden strokeWidth={1.75} />
        {batch ? `Cook once, ${dish.portions} days` : "Quick"}
      </Badge>
    </span>
  );
}
