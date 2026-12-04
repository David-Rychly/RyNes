import { Controller, useFormContext } from "react-hook-form";
import { SelectField } from "@/components/form/select-field";
import { DOCTOR_NOTE, WEEKDAYS } from "../../constants";
import type { ProfileDraft } from "../../lib";
import { NumberField } from "./number-field";

const FAST_OPTIONS = [
  { value: "none", label: "No fast day" },
  ...WEEKDAYS.map((label, i) => ({ value: String(i), label })),
];

/** Where the person is heading: weight, daily calories and the fast day. */
export function GoalFields({ needsWeight }: { needsWeight: boolean }) {
  const { control } = useFormContext<ProfileDraft>();
  return (
    <>
      <div className="grid grid-cols-2 items-start gap-4">
        {needsWeight ? <NumberField id="profile-current" name="currentKg" label="Weight now (kg)" /> : null}
        <NumberField id="profile-target" name="targetKg" label="Target (kg)" />
      </div>
      <div className="flex flex-col gap-2">
        <NumberField
          id="profile-kcal"
          name="dailyKcal"
          label="Calories a day"
          optional
          placeholder="Calculate for me"
          hint="profile-kcal-hint"
        />
        <p id="profile-kcal-hint" className="type-small text-muted-foreground">
          Leave it empty for 500 under what you burn. It then stays the same until you change it.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Controller
          control={control}
          name="fastDay"
          render={({ field }) => (
            <SelectField id="profile-fast" label="Fast day" value={field.value} options={FAST_OPTIONS} onChange={field.onChange} />
          )}
        />
        <p className="type-small text-muted-foreground">
          A day with no food, once a week. {DOCTOR_NOTE}
        </p>
      </div>
    </>
  );
}
