import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { ErrorLine, Field } from "@/components/form/field";
import { Segmented } from "@/components/form/segmented";
import { PREP_OPTIONS, SLOT_LABEL, SLOTS } from "../../constants";
import type { DishDraft } from "../../lib";

/** Which meals the dish suits, and how much cooking it takes. */
export function CookingFields() {
  const { register, control, formState } = useFormContext<DishDraft>();
  const prep = useWatch({ control, name: "prep" });
  const { slots: slotsError, portions: portionsError } = formState.errors;
  return (
    <>
      <Controller
        control={control}
        name="slots"
        render={({ field }) => (
          <fieldset
            className="flex flex-col gap-2"
            aria-describedby={slotsError ? "dish-slots-error" : undefined}
          >
            <legend className="mb-2 text-sm leading-none font-medium">Planned for</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {SLOTS.map((slot) => (
                <div key={slot} className="flex items-center gap-2">
                  <Checkbox
                    id={`dish-slot-${slot}`}
                    checked={field.value.includes(slot)}
                    onCheckedChange={(on) =>
                      field.onChange(SLOTS.filter((s) => (s === slot ? on === true : field.value.includes(s))))
                    }
                  />
                  <Label htmlFor={`dish-slot-${slot}`}>{SLOT_LABEL[slot]}</Label>
                </div>
              ))}
            </div>
            {slotsError ? <ErrorLine id="dish-slots-error">{slotsError.message}</ErrorLine> : null}
          </fieldset>
        )}
      />
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="prep"
          render={({ field }) => (
            <Segmented id="dish-prep" label="Cooking" options={PREP_OPTIONS} value={field.value} onChange={field.onChange} />
          )}
        />
        {prep === "batch" ? (
          <Field id="dish-portions" label="Days one cooking covers" error={portionsError?.message}>
            <Input
              id="dish-portions"
              type="number"
              inputMode="numeric"
              min={1}
              max={7}
              aria-invalid={!!portionsError || undefined}
              aria-describedby={portionsError ? "dish-portions-error" : undefined}
              className="type-num"
              {...register("portions")}
            />
          </Field>
        ) : null}
      </div>
    </>
  );
}
