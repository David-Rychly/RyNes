import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import type { Exercise } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import type { DraftSet, TemplateDraft } from "../../lib";
import { RestField } from "./rest-field";
import { addSet, addWarmup, SetRows } from "./set-rows";

/** An open exercise's sets, buttons to add more, and its rest time. */
export function SetsPanel({ index, exercise }: { index: number; exercise: Exercise }) {
  const { control, getValues } = useFormContext<TemplateDraft>();
  const name = `exercises.${index}.sets` as const;
  const sets = useFieldArray({ control, name });
  const more = (label: string, next: (sets: DraftSet[]) => DraftSet[]) => (
    <Button type="button" variant="secondary" className="flex-1" onClick={() => sets.replace(next(getValues(name)))}>
      {label}
    </Button>
  );
  return (
    <>
      <SetRows
        index={index}
        name={exercise.name}
        tracking={exercise.tracking}
        rows={sets.fields}
        onRemove={sets.remove}
      />
      <div className="flex gap-2">
        {more("Add set", addSet)}
        {more("Add warm-up", addWarmup)}
      </div>
      <Controller
        control={control}
        name={`exercises.${index}.restSeconds`}
        render={({ field }) => (
          <RestField id={`rest-${index}`} value={field.value} onChange={field.onChange} />
        )}
      />
    </>
  );
}
