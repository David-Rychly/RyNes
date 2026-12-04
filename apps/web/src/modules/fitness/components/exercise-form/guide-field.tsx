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
export function GuideField({
  draft,
  onChange,
}: {
  draft: ExerciseDraft;
  onChange: (patch: Partial<ExerciseDraft>) => void;
}) {
  const picked = GUIDE_OPTIONS.find((o) => o.value === draft.guide) ?? null;
  return (
    <div className="flex items-end gap-3">
      <div className="min-w-0 flex-1">
        <Field id="exercise-guide" label="Drawing" optional>
          <Combobox<GuideOption>
            items={GUIDE_OPTIONS}
            value={picked}
            onValueChange={(next) => onChange({ guide: next?.value ?? null })}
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
