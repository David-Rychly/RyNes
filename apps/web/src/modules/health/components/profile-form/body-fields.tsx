import type { Activity } from "@repo/shared/health";
import { Segmented } from "@/components/form/segmented";
import { ACTIVITY_LABEL, SEX_OPTIONS } from "../../constants";
import type { ProfileDraft } from "../../lib";
import { NumberField } from "./number-field";
import { SelectField } from "@/components/form/select-field";

export type DraftProps = { draft: ProfileDraft; onChange: (patch: Partial<ProfileDraft>) => void };

/** What the calorie estimate is worked out from. */
export function BodyFields({ draft, onChange }: DraftProps) {
  return (
    <>
      <Segmented
        id="profile-sex"
        label="Sex"
        options={SEX_OPTIONS}
        value={draft.sex}
        onChange={(sex) => onChange({ sex })}
      />
      <div className="grid grid-cols-2 gap-4">
        <NumberField
          id="profile-birth-year"
          label="Birth year"
          value={draft.birthYear}
          onChange={(birthYear) => onChange({ birthYear })}
        />
        <NumberField
          id="profile-height"
          label="Height (cm)"
          value={draft.heightCm}
          onChange={(heightCm) => onChange({ heightCm })}
        />
      </div>
      <SelectField
        id="profile-activity"
        label="A typical week"
        value={draft.activity}
        options={Object.entries(ACTIVITY_LABEL).map(([value, label]) => ({ value, label }))}
        onChange={(activity) => onChange({ activity: activity as Activity })}
      />
    </>
  );
}
