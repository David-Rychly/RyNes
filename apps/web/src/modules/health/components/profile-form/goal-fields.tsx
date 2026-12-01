import { DOCTOR_NOTE, WEEKDAYS } from "../../constants";
import type { DraftProps } from "./body-fields";
import { NumberField } from "./number-field";
import { SelectField } from "@/components/form/select-field";

const FAST_OPTIONS = [
  { value: "none", label: "No fast day" },
  ...WEEKDAYS.map((label, i) => ({ value: String(i), label })),
];

/** Where the person is heading: weight, daily calories and the fast day. */
export function GoalFields({
  draft,
  onChange,
  needsWeight,
}: DraftProps & { needsWeight: boolean }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        {needsWeight ? (
          <NumberField
            id="profile-current"
            label="Weight now (kg)"
            value={draft.currentKg}
            onChange={(currentKg) => onChange({ currentKg })}
          />
        ) : null}
        <NumberField
          id="profile-target"
          label="Target (kg)"
          value={draft.targetKg}
          onChange={(targetKg) => onChange({ targetKg })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <NumberField
          id="profile-kcal"
          label="Calories a day"
          optional
          value={draft.dailyKcal}
          placeholder="Calculate for me"
          onChange={(dailyKcal) => onChange({ dailyKcal })}
        />
        <p className="type-small text-muted-foreground">
          Leave it empty for 500 under what you burn. It then stays the same until you change it.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <SelectField
          id="profile-fast"
          label="Fast day"
          value={draft.fastDay}
          options={FAST_OPTIONS}
          onChange={(fastDay) => onChange({ fastDay })}
        />
        <p className="type-small text-muted-foreground">
          A day with no food, once a week. {DOCTOR_NOTE}
        </p>
      </div>
    </>
  );
}
