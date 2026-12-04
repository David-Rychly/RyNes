import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@repo/ui/components/combobox";
import { Field } from "@/components/form/field";
import { GUIDE_OPTIONS, guideFrame, type ExerciseDraft, type GuideOption } from "../../lib";

/** Picks one of the Workout Guide drawings of the move, by name, with a preview of the first one. */
export function GuideField() {
  const { control } = useFormContext<ExerciseDraft>();
  const guide = useWatch({ control, name: "guide" });
  const picked = GUIDE_OPTIONS.find((o) => o.value === guide) ?? null;
  return (
    <div className="flex items-end gap-3">
      <div className="min-w-0 flex-1">
        <Field id="exercise-guide" label="Drawing" optional>
          <Controller
            control={control}
            name="guide"
            render={({ field }) => (
              <Combobox<GuideOption>
                items={GUIDE_OPTIONS}
                value={picked}
                onValueChange={(next) => field.onChange(next?.value ?? null)}
              >
                <ComboboxInput
                  id="exercise-guide"
                  placeholder="Search drawings, e.g. bench press"
                  showClear={!!picked}
                />
                <ComboboxContent>
                  <ComboboxEmpty>No drawing matches. Try a shorter name.</ComboboxEmpty>
                  <ComboboxList>
                    {(item: GuideOption) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            )}
          />
        </Field>
      </div>
      <span className="flex size-16 shrink-0 items-center justify-center rounded-md border bg-surface-side">
        {picked ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={guideFrame(picked.value)}
            alt={`${picked.label}, preview`}
            className="size-14"
          />
        ) : null}
      </span>
    </div>
  );
}
