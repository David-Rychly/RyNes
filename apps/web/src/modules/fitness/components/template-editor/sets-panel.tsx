import { Button } from "@repo/ui/components/button";
import type { DraftExercise } from "../../lib";
import { RestField } from "./rest-field";
import { addSet, addWarmup, SetRows } from "./set-rows";

/** An open exercise's sets, buttons to add more, and its rest time. */
export function SetsPanel({
  planned,
  onChange,
}: {
  planned: DraftExercise;
  onChange: (patch: Partial<DraftExercise>) => void;
}) {
  const { exercise, sets } = planned;
  const more = (label: string, next: () => DraftExercise["sets"]) => (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="flex-1"
      onClick={() => onChange({ sets: next() })}
    >
      {label}
    </Button>
  );
  return (
    <>
      <SetRows
        name={exercise.name}
        tracking={exercise.tracking}
        sets={sets}
        onChange={(next) => onChange({ sets: next })}
      />
      <div className="flex gap-2">
        {more("Add set", () => addSet(sets))}
        {more("Add warm-up", () => addWarmup(sets))}
      </div>
      <RestField
        id={`rest-${planned.key}`}
        value={planned.restSeconds}
        onChange={(restSeconds) => onChange({ restSeconds })}
      />
    </>
  );
}
