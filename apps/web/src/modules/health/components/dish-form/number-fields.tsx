import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { DishDraft } from "../../lib";

const FIELDS = [
  { key: "kcal", label: "Calories (kcal)" },
  { key: "proteinG", label: "Protein (g)" },
] as const;

/** Calories and protein of one portion. */
export function NumberFields({
  draft,
  onChange,
}: {
  draft: DishDraft;
  onChange: (patch: Partial<DishDraft>) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {FIELDS.map(({ key, label }) => (
        <Field key={key} id={`dish-${key}`} label={label}>
          <Input
            id={`dish-${key}`}
            type="number"
            inputMode="numeric"
            min={0}
            value={draft[key]}
            onChange={(e) => onChange({ [key]: e.target.value })}
            className="type-num text-[15px]"
          />
        </Field>
      ))}
    </div>
  );
}
