import { SelectField } from "@/components/form/select-field";
import { REST_OPTIONS } from "../../constants";
import { formatSeconds } from "../../lib";

const OPTIONS = REST_OPTIONS.map((s) => ({
  value: String(s),
  label: s === 0 ? "No timer" : formatSeconds(s),
}));

/** How long to rest after each set of one exercise. */
export function RestField({
  id,
  value,
  onChange,
}: {
  id: string;
  value: number;
  onChange: (seconds: number) => void;
}) {
  // A rest saved before the options changed still shows.
  const options = OPTIONS.some((o) => o.value === String(value))
    ? OPTIONS
    : [...OPTIONS, { value: String(value), label: formatSeconds(value) }];
  return (
    <SelectField
      id={id}
      label="Rest between sets"
      value={String(value)}
      options={options}
      onChange={(v) => onChange(Number(v))}
    />
  );
}
