import { Controller, useFormContext } from "react-hook-form";
import { Segmented } from "@/components/form/segmented";
import { SelectField } from "@/components/form/select-field";
import { ACTIVITY_LABEL, SEX_OPTIONS } from "../../constants";
import type { ProfileDraft } from "../../lib";
import { NumberField } from "./number-field";

const ACTIVITY_OPTIONS = Object.entries(ACTIVITY_LABEL).map(([value, label]) => ({ value, label }));

/** What the calorie estimate is worked out from. */
export function BodyFields() {
  const { control } = useFormContext<ProfileDraft>();
  return (
    <>
      <Controller
        control={control}
        name="sex"
        render={({ field }) => (
          <Segmented id="profile-sex" label="Sex" options={SEX_OPTIONS} value={field.value} onChange={field.onChange} />
        )}
      />
      <div className="grid grid-cols-2 items-start gap-4">
        <NumberField id="profile-birth-year" name="birthYear" label="Birth year" />
        <NumberField id="profile-height" name="heightCm" label="Height (cm)" />
      </div>
      <Controller
        control={control}
        name="activity"
        render={({ field }) => (
          <SelectField
            id="profile-activity"
            label="A typical week"
            value={field.value}
            options={ACTIVITY_OPTIONS}
            onChange={field.onChange}
          />
        )}
      />
    </>
  );
}
