import { useFormContext } from "react-hook-form";
import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";
import type { ProfileDraft } from "../../lib";

type NumberName = "birthYear" | "heightCm" | "currentKg" | "targetKg" | "dailyKcal";

/** A labelled number from the profile form, typed as text so a comma works as well as a point. */
export function NumberField({
  id,
  name,
  label,
  placeholder,
  optional,
  hint,
}: {
  id: string;
  name: NumberName;
  label: string;
  placeholder?: string;
  optional?: boolean;
  /** The id of a hint under the field, read out with it. */
  hint?: string;
}) {
  const { register, formState } = useFormContext<ProfileDraft>();
  const error = formState.errors[name]?.message;
  const describedBy = [hint, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <Field id={id} label={label} optional={optional} error={error}>
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        className="type-num text-[15px]"
        {...register(name)}
      />
    </Field>
  );
}
