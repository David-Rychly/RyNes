import { ChevronRight, CookingPot, Plus, Repeat } from "lucide-react";
import type { Dish, MealSlot } from "@repo/shared/health";
import { SLOT_LABEL } from "../../constants";
import { formatKcal, type cookNote } from "../../lib";

/** One meal of a day: the chosen dish, or an invitation to choose. The whole row opens the picker. */
export function MealRow({
  day,
  slot,
  dish,
  note,
  onPick,
}: {
  /** The day's name, read out before the meal. */
  day: string;
  slot: MealSlot;
  dish: Dish | undefined;
  note: ReturnType<typeof cookNote>;
  /** Missing for people who can only look. */
  onPick?: () => void;
}) {
  const NoteIcon = note?.cook ? CookingPot : Repeat;
  const Action = dish ? ChevronRight : Plus;

  return (
    <li className="border-t first:border-t-0">
      <button
        type="button"
        onClick={onPick}
        disabled={!onPick}
        className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-md px-2 py-row text-left transition-colors outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="type-small text-muted-foreground">
            <span className="sr-only">{day}, </span>
            {SLOT_LABEL[slot]}
          </span>
          {dish ? (
            <>
              <span className="type-body-strong">{dish.name}</span>
              <span className="type-small flex flex-wrap items-center gap-x-3 text-muted-foreground">
                <span className="type-num">{formatKcal(dish.kcal)}</span>
                {note ? (
                  <span className="inline-flex items-center gap-1">
                    <NoteIcon aria-hidden className="size-3.5" strokeWidth={1.75} />
                    {note.label}
                  </span>
                ) : null}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">
              {onPick ? "Choose a dish" : "Nothing planned"}
            </span>
          )}
        </span>
        {onPick ? (
          <Action
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
            strokeWidth={1.75}
          />
        ) : null}
      </button>
    </li>
  );
}
