import { Controller, useFormContext, useWatch } from "react-hook-form";
import type { BodyPart } from "@repo/shared/fitness";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Label } from "@repo/ui/components/label";
import { ErrorLine } from "@/components/form/field";
import { SelectField } from "@/components/form/select-field";
import { BODY_PART_LABEL, BODY_PARTS } from "../../constants";
import type { ExerciseDraft } from "../../lib";

const options = BODY_PARTS.map((p) => ({ value: p, label: BODY_PART_LABEL[p] }));

/** The main muscle, and the others it works too. */
export function MuscleFields() {
  const { control, getValues, setValue, formState } = useFormContext<ExerciseDraft>();
  const bodyPart = useWatch({ control, name: "bodyPart" });
  const others = BODY_PARTS.filter((p) => p !== bodyPart);
  const alsoError = formState.errors.alsoWorks?.message;
  return (
    <>
      <Controller
        control={control}
        name="bodyPart"
        render={({ field }) => (
          <SelectField
            id="exercise-body-part"
            label="Body part"
            value={field.value}
            options={options}
            onChange={(value) => {
              field.onChange(value);
              // The main muscle isn't also one of the others.
              setValue("alsoWorks", getValues("alsoWorks").filter((p) => p !== value));
            }}
          />
        )}
      />
      <Controller
        control={control}
        name="alsoWorks"
        render={({ field }) => (
          <fieldset className="flex flex-col gap-2" aria-describedby={alsoError ? "exercise-also-error" : undefined}>
            <legend className="mb-2 text-sm leading-none font-medium">
              Works too <span className="font-normal text-muted-foreground">(optional)</span>
            </legend>
            <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
              {others.map((part: BodyPart) => (
                <div key={part} className="flex items-center gap-2">
                  <Checkbox
                    id={`exercise-also-${part}`}
                    checked={field.value.includes(part)}
                    onCheckedChange={(on) =>
                      field.onChange(others.filter((p) => (p === part ? on === true : field.value.includes(p))))
                    }
                  />
                  <Label htmlFor={`exercise-also-${part}`}>{BODY_PART_LABEL[part]}</Label>
                </div>
              ))}
            </div>
            {alsoError ? <ErrorLine id="exercise-also-error">{alsoError}</ErrorLine> : null}
          </fieldset>
        )}
      />
    </>
  );
}
