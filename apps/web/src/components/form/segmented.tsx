import { cn } from "@repo/ui/lib/utils";

/** A few choices side by side, like Low / Medium / High. */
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
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <span id={id} className="text-sm leading-none font-medium">
        {label}
      </span>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-md border border-input bg-secondary p-1">
        {(Object.keys(options) as K[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={value === k}
            onClick={() => onChange(k)}
            className={cn(
              "h-9 cursor-pointer rounded-sm font-semibold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              value === k
                ? "bg-surface-3 text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {options[k].label}
          </button>
        ))}
      </div>
    </div>
  );
}
