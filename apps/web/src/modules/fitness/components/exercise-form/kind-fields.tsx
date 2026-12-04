import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import { Segmented } from "@/components/form/segmented";
import { SelectField } from "@/components/form/select-field";
import { EQUIPMENT_LABEL, TRACKING_HINT, TRACKING_OPTIONS } from "../../constants";
import type { ExerciseDraft } from "../../lib";

const equipment = Object.entries(EQUIPMENT_LABEL).map(([value, label]) => ({ value, label }));

/** What it's done with, what a set records, and which movement it is a version of. */
export function KindFields({
  movements,
}: {
  /** Movements already on the list, offered while typing. */
  movements: string[];
}) {
  const { register, control, formState } = useFormContext<ExerciseDraft>();
  const [name, tracking] = useWatch({ control, name: ["name", "tracking"] });
  const movementError = formState.errors.movement?.message;
  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="equipment"
          render={({ field }) => (
            <SelectField
              id="exercise-equipment"
              label="Equipment"
              value={field.value}
              options={equipment}
              onChange={field.onChange}
            />
          )}
        />
        <Field id="exercise-movement" label="Movement" error={movementError}>
          <Input
            id="exercise-movement"
            list="exercise-movements"
            placeholder={name || "e.g. Shoulder press"}
            aria-invalid={!!movementError || undefined}
            aria-describedby={
              movementError ? "exercise-movement-hint exercise-movement-error" : "exercise-movement-hint"
            }
            {...register("movement")}
          />
          <datalist id="exercise-movements">
            {movements.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </Field>
      </div>
      <p id="exercise-movement-hint" className="-mt-3 type-small text-muted-foreground">
        Give versions of one move the same movement, and a workout can switch between them in one
        tap.
      </p>
      <div className="flex flex-col gap-2">
        <Controller
          control={control}
          name="tracking"
          render={({ field }) => (
            <Segmented
              id="exercise-tracking"
              label="Each set records"
              options={TRACKING_OPTIONS}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <p className="type-small text-muted-foreground">{TRACKING_HINT[tracking]}</p>
      </div>
    </>
  );
}
