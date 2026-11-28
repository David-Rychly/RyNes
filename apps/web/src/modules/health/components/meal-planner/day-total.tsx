import { Check, TriangleAlert } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { formatKcal, totalState, type DayTotal as Total } from "../../lib";

/** The day's calories against the target, with a word and an icon when it matters. */
export function DayTotal({ total, target }: { total: Total; target: number | null }) {
  if (total.meals === 0)
    return <span className="type-small text-muted-foreground">Nothing yet</span>;
  const state = totalState(total, target);

  return (
    <span
      className={cn(
        "type-small inline-flex items-center gap-1.5",
        state === "over"
          ? "text-warning"
          : state === "within"
            ? "text-success"
            : "text-muted-foreground",
      )}
    >
      {state === "over" ? (
        <TriangleAlert aria-hidden className="size-4" strokeWidth={1.75} />
      ) : null}
      {state === "within" ? <Check aria-hidden className="size-4" strokeWidth={2} /> : null}
      <span className="type-num">
        {formatKcal(total.kcal)}
        {state === "over" && target !== null ? `, ${total.kcal - target} over` : null}
      </span>
    </span>
  );
}
