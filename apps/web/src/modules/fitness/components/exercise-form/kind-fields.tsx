import type { Equipment } from "@repo/shared/fitness";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import { Segmented } from "@/components/form/segmented";
import { SelectField } from "@/components/form/select-field";
import { EQUIPMENT_LABEL, TRACKING_HINT, TRACKING_OPTIONS } from "../../constants";
import type { ExerciseDraft } from "../../lib";

const equipment = (Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((e) => ({
  value: e,
  label: EQUIPMENT_LABEL[e],
}));

/** What it's done with, what a set records, and which movement it is a version of. */
export function KindFields({
  draft,
  movements,
  onChange,
}: {
  draft: ExerciseDraft;
  /** Movements already on the list, offered while typing. */
  movements: string[];
  onChange: (patch: Partial<ExerciseDraft>) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <SelectField
          id="exercise-equipment"
          label="Equipment"
          value={draft.equipment}
          options={equipment}
          onChange={(value) => onChange({ equipment: value as Equipment })}
        />
        <Field id="exercise-movement" label="Movement">
          <Input
            id="exercise-movement"
            list="exercise-movements"
            value={draft.movement}
            onChange={(e) => onChange({ movement: e.target.value })}
            placeholder={draft.name || "e.g. Shoulder press"}
            maxLength={60}
            aria-describedby="exercise-movement-hint"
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
        <Segmented
          id="exercise-tracking"
          label="Each set records"
          options={TRACKING_OPTIONS}
          value={draft.tracking}
          onChange={(tracking) => onChange({ tracking })}
        />
        <p className="type-small text-muted-foreground">{TRACKING_HINT[draft.tracking]}</p>
      </div>
    </>
  );
}
