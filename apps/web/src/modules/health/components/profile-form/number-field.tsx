import { Input } from "@repo/ui/components/input";
import { Field } from "@/components/form/field";

/** A labelled number, typed as text so a comma works as well as a point. */
export function NumberField({
  id,
  label,
  value,
  onChange,
  placeholder,
  optional,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  optional?: boolean;
}) {
  return (
    <Field id={id} label={label} optional={optional}>
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="type-num text-[15px]"
      />
    </Field>
  );
}
