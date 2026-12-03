import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { cn } from "@repo/ui/lib/utils";

/** A few pressed-or-not buttons for one choice, without a visible label: chips, or a full-width bar (`wide`). */
export function Toggle<K extends string>({
  label,
  options,
  value,
  onChange,
  wide,
}: {
  label: string;
  options: Record<K, { label: string }>;
  value: K;
  onChange: (value: K) => void;
  wide?: boolean;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant={wide ? "outline" : "default"}
      spacing={wide ? 0 : 1}
      value={[value]}
      onValueChange={(next) => next[0] && onChange(next[0] as K)}
      className={cn(wide && "w-full")}
    >
      {(Object.keys(options) as K[]).map((k) => (
        <ToggleGroupItem
          key={k}
          value={k}
          className={
            wide
              ? "flex-1 text-muted-foreground aria-pressed:text-foreground"
              : "min-w-11 aria-pressed:bg-primary-soft aria-pressed:text-primary-strong"
          }
        >
          {options[k].label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
