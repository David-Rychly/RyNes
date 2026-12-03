import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";

/** A few choices side by side, like Low / Medium / High. One is always picked. */
export function Segmented<K extends string>({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: Record<K, { label: string }>;
  value: K;
  onChange: (value: K) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="text-xs/relaxed leading-none font-medium">
        {label}
      </span>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        spacing={0}
        value={[value]}
        // Pressing the picked one again would leave nothing picked; keep it.
        onValueChange={(next) => next[0] && onChange(next[0] as K)}
        className="w-full"
      >
        {(Object.keys(options) as K[]).map((k) => (
          <ToggleGroupItem
            key={k}
            value={k}
            className="flex-1 text-muted-foreground aria-pressed:text-foreground"
          >
            {options[k].label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
