import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { AREAS } from "../../constants";

const ALL = "all";

/** Chips that narrow the list to one area of the body. Pressing the chosen one again shows all. */
export function AreaFilter({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const options = [{ id: ALL, label: "All" }, ...AREAS];
  return (
    <ToggleGroup
      aria-label="Body part"
      value={[value ?? ALL]}
      onValueChange={(next) => onChange(next[0] && next[0] !== ALL ? (next[0] as string) : null)}
      className="flex-wrap"
    >
      {options.map((area) => (
        <ToggleGroupItem
          key={area.id}
          value={area.id}
          className="bg-secondary text-muted-foreground aria-pressed:bg-primary-soft aria-pressed:text-primary-strong"
        >
          {area.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
