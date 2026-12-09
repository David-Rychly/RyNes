import type { Exercise, SetTarget } from "@repo/shared/fitness";
import { cn } from "@repo/ui/lib/utils";
import { EQUIPMENT_LABEL } from "../../constants";
import { formatSet } from "../../lib";
import { GuideThumb } from "../guide-thumb";

/** An exercise to swap to, with its best set from last time, as a tile (variants) or a row. */
export function SwapOption({
  exercise,
  last,
  tile = false,
  onPick,
}: {
  exercise: Exercise;
  last: SetTarget[] | undefined;
  tile?: boolean;
  onPick: (exercise: Exercise) => void;
}) {
  const working = last?.filter((s) => !s.warmup) ?? [];
  const top = working.reduce<SetTarget | undefined>(
    (best, s) => (!best || (s.kg ?? 0) > (best.kg ?? 0) ? s : best),
    undefined,
  );
  const lastLine = top ? `Last ${formatSet(top, exercise.tracking)}` : "Not done yet";
  const title = tile ? EQUIPMENT_LABEL[exercise.equipment] : exercise.name;
  const sub = tile
    ? exercise.name
    : `${EQUIPMENT_LABEL[exercise.equipment]}, ${lastLine.toLowerCase()}`;

  return (
    <button
      type="button"
      onClick={() => onPick(exercise)}
      className={cn(
        "flex w-full text-left outline-none focus-visible:outline-2 focus-visible:outline-ring",
        tile
          ? "items-start rounded-lg border bg-secondary p-3 hover:bg-surface-3"
          : "-mx-2 w-[calc(100%+1rem)] items-center gap-3 rounded-md px-2 py-2 hover:bg-secondary",
      )}
    >
      {tile ? null : <GuideThumb slug={exercise.guide} />}
      <span className={cn("flex min-w-0 flex-col", !tile && "flex-1")}>
        <span className="font-semibold">{title}</span>
        <span className="type-small text-muted-foreground">{sub}</span>
        {tile ? <span className="type-small type-num text-subtle">{lastLine}</span> : null}
      </span>
    </button>
  );
}
