import { useId } from "react";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";

/** A labelled row of toggle chips, one of them picked. */
export function ChipGroup<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: { value: V; label: string }[];
  onChange: (value: V) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="type-label text-muted-foreground">
        {label}
      </span>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        value={[value]}
        onValueChange={(next) => next[0] && onChange(next[0] as V)}
        className="flex-wrap"
      >
        {options.map((o) => (
          <ToggleGroupItem
            key={o.value}
            value={o.value}
            className="aria-pressed:border-primary-strong aria-pressed:bg-primary-soft aria-pressed:text-primary-strong"
          >
            {o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
