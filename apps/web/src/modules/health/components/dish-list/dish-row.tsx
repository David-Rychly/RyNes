import { Pencil } from "lucide-react";
import type { Dish } from "@repo/shared/health";
import { Button } from "@repo/ui/components/button";
import { DishMeta } from "../dish-meta";

/** One dish: its name, what goes in it, its numbers and an edit button. */
export function DishRow({ dish, onEdit }: { dish: Dish; onEdit?: () => void }) {
  return (
    <li className="flex items-start gap-3 border-t px-card py-row first:border-t-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="type-h3">{dish.name}</h2>
        {dish.notes ? (
          <p className="type-small max-w-[70ch] text-muted-foreground">{dish.notes}</p>
        ) : null}
        <DishMeta dish={dish} />
      </div>
      {onEdit ? (
        <Button
          variant="ghost"
          size="icon"
          onClick={onEdit}
          aria-label={`Edit ${dish.name}`}
          className="-mt-1.5 -mr-2.5"
        >
          <Pencil strokeWidth={1.75} />
        </Button>
      ) : null}
    </li>
  );
}
