import { Check } from "lucide-react";
import type { Dish } from "@repo/shared/health";
import { cn } from "@repo/ui/lib/utils";
import { DishMeta } from "../dish-meta";

/** A dish that can be chosen for a meal. */
export function DishOption({
  dish,
  selected,
  onChoose,
}: {
  dish: Dish;
  selected: boolean;
  onChoose: () => void;
}) {
  return (
    <li className="border-t first:border-t-0">
      <button
        type="button"
        onClick={onChoose}
        aria-pressed={selected}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-row text-left transition-colors outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          selected && "bg-secondary",
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="type-body-strong">{dish.name}</span>
          <DishMeta dish={dish} />
        </span>
        {selected ? (
          <Check aria-hidden className="size-5 shrink-0 text-primary-strong" strokeWidth={2} />
        ) : null}
      </button>
    </li>
  );
}
