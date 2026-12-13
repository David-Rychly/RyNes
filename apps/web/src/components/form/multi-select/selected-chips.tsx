import { cn } from "@repo/ui/lib/utils";
import { useVisibleCount } from "./use-visible-count";

type Chip = { value: string; label: string };

function ChipView({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-sm bg-primary-soft px-1.5 py-px text-xs/relaxed whitespace-nowrap text-primary-strong",
        className,
      )}
    >
      {label}
    </span>
  );
}

/**
 * The picked options as chips on one line, then "+N" for the rest; hovering lists
 * every one. The placeholder while nothing is picked.
 */
export function SelectedChips({ chips, placeholder }: { chips: Chip[]; placeholder: string }) {
  const key = chips.map((c) => c.value).join("\n");
  const { lineRef, measureRef, visible } = useVisibleCount(key, chips.length);
  const hidden = chips.length - visible;

  if (chips.length === 0) return <span className="text-muted-foreground">{placeholder}</span>;

  return (
    <span
      ref={lineRef}
      title={hidden > 0 ? chips.map((c) => c.label).join(", ") : undefined}
      className="relative flex w-full min-w-0"
    >
      {/* A hidden copy to measure each chip and a sample "+N". */}
      <span ref={measureRef} aria-hidden className="invisible absolute flex gap-1">
        {chips.map((c) => (
          <ChipView key={c.value} label={c.label} />
        ))}
        <ChipView label={`+${chips.length}`} />
      </span>
      <span className="flex w-full min-w-0 gap-1 overflow-hidden">
        {chips.slice(0, visible).map((c) => (
          <ChipView key={c.value} label={c.label} className="min-w-0 truncate" />
        ))}
        {hidden > 0 ? <ChipView label={`+${hidden}`} className="shrink-0" /> : null}
      </span>
    </span>
  );
}
