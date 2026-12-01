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
    <div
      role="group"
      aria-label={label}
      className={cn(
        "gap-1",
        wide ? "grid auto-cols-fr grid-flow-col rounded-md bg-secondary p-1" : "flex",
      )}
    >
      {(Object.keys(options) as K[]).map((k) => (
        <button
          key={k}
          type="button"
          aria-pressed={value === k}
          onClick={() => onChange(k)}
          className={cn(
            "cursor-pointer font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            wide ? "h-9 rounded-sm" : "type-small h-8 min-w-11 rounded-sm px-2",
            value === k
              ? wide
                ? "bg-surface-3 text-foreground"
                : "bg-primary-soft text-primary-strong"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {options[k].label}
        </button>
      ))}
    </div>
  );
}
