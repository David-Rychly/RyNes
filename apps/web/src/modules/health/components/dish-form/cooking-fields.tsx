import { Checkbox } from "@repo/ui/components/checkbox";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { Field } from "@/components/form/field";
import { Segmented } from "@/components/form/segmented";
import { PREP_OPTIONS, SLOT_LABEL, SLOTS } from "../../constants";
import type { DishDraft } from "../../lib";

/** Which meals the dish suits, and how much cooking it takes. */
export function CookingFields({
  draft,
  onChange,
}: {
  draft: DishDraft;
  onChange: (patch: Partial<DishDraft>) => void;
}) {
  return (
    <>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm leading-none font-medium">Planned for</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {SLOTS.map((slot) => (
            <div key={slot} className="flex items-center gap-2">
              <Checkbox
                id={`dish-slot-${slot}`}
                checked={draft.slots.includes(slot)}
                onCheckedChange={(on) =>
                  onChange({
                    slots: SLOTS.filter((s) =>
                      s === slot ? on === true : draft.slots.includes(s),
                    ),
                  })
                }
              />
              <Label htmlFor={`dish-slot-${slot}`}>{SLOT_LABEL[slot]}</Label>
            </div>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
        <Segmented
          id="dish-prep"
          label="Cooking"
          options={PREP_OPTIONS}
          value={draft.prep}
          onChange={(prep) => onChange({ prep })}
        />
        {draft.prep === "batch" ? (
          <Field id="dish-portions" label="Days one cooking covers">
            <Input
              id="dish-portions"
              type="number"
              inputMode="numeric"
              min={1}
              max={7}
              value={draft.portions}
              onChange={(e) => onChange({ portions: e.target.value })}
              className="type-num text-[15px]"
            />
          </Field>
        ) : null}
      </div>
    </>
  );
}
