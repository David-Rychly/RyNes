import { useFormContext } from "react-hook-form";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { DishDraft } from "../../lib";

const FIELDS = [
  { key: "kcal", label: "Calories (kcal)" },
  { key: "proteinG", label: "Protein (g)" },
] as const;

/** Calories and protein of one portion. */
export function NumberFields() {
  const { register, formState } = useFormContext<DishDraft>();
  return (
    <div className="grid grid-cols-2 items-start gap-4">
      {FIELDS.map(({ key, label }) => {
        const error = formState.errors[key]?.message;
        return (
          <Field key={key} id={`dish-${key}`} label={label} error={error}>
            <Input
              id={`dish-${key}`}
              type="number"
              inputMode="numeric"
              min={0}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? `dish-${key}-error` : undefined}
              className="type-num text-[15px]"
              {...register(key)}
            />
          </Field>
        );
      })}
    </div>
  );
}
