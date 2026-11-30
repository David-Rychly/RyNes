import type { BodyPart } from "@repo/shared/fitness";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Label } from "@repo/ui/components/label";
import { SelectField } from "@/components/form/select-field";
import { BODY_PART_LABEL, BODY_PARTS } from "../../constants";
import type { ExerciseDraft } from "../../lib";

const options = BODY_PARTS.map((p) => ({ value: p, label: BODY_PART_LABEL[p] }));

/** The main muscle, and the others it works too. */
export function MuscleFields({
  draft,
  onChange,
}: {
  draft: ExerciseDraft;
  onChange: (patch: Partial<ExerciseDraft>) => void;
}) {
  const others = BODY_PARTS.filter((p) => p !== draft.bodyPart);
  return (
    <>
      <SelectField
        id="exercise-body-part"
        label="Body part"
        value={draft.bodyPart}
        options={options}
        onChange={(value) => {
          const bodyPart = value as BodyPart;
          onChange({ bodyPart, alsoWorks: draft.alsoWorks.filter((p) => p !== bodyPart) });
        }}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm leading-none font-medium">
          Works too <span className="font-normal text-muted-foreground">(optional)</span>
        </legend>
        <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
          {others.map((part) => (
            <div key={part} className="flex items-center gap-2">
              <Checkbox
                id={`exercise-also-${part}`}
                checked={draft.alsoWorks.includes(part)}
                onCheckedChange={(on) =>
                  onChange({
                    alsoWorks: others.filter((p) =>
                      p === part ? on === true : draft.alsoWorks.includes(p),
                    ),
                  })
                }
              />
              <Label htmlFor={`exercise-also-${part}`}>{BODY_PART_LABEL[part]}</Label>
            </div>
          ))}
        </div>
      </fieldset>
    </>
  );
}
