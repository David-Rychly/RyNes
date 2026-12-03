import type { ComponentProps } from "react";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { cn } from "@repo/ui/lib/utils";

type PillsProps<V extends string> = Omit<
  ComponentProps<typeof ToggleGroup>,
  "value" | "onValueChange" | "onChange" | "variant" | "size"
> & { value: V; onChange: (value: V) => void };

/** A row of filter pills, one of them picked. Arrow keys move between them. */
export function Pills<V extends string>({ value, onChange, className, ...props }: PillsProps<V>) {
  return (
    <ToggleGroup
      variant="outline"
      size="sm"
      value={[value]}
      onValueChange={(next) => next[0] && onChange(next[0] as V)}
      className={cn("flex-wrap", className)}
      {...props}
    />
  );
}

/** One pill in `Pills`. The picked one shows tinted. */
export function TogglePill({ className, ...props }: ComponentProps<typeof ToggleGroupItem>) {
  return (
    <ToggleGroupItem
      className={cn(
        "text-muted-foreground aria-pressed:border-transparent aria-pressed:bg-primary-soft aria-pressed:text-primary-strong aria-pressed:hover:bg-primary-soft",
        className,
      )}
      {...props}
    />
  );
}

/** `Pills` under a visible label, read out as the group's name. */
export function PillGroup<V extends string>({
  id,
  label,
  ...props
}: PillsProps<V> & { id: string; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="type-small text-muted-foreground">
        {label}
      </span>
      <Pills aria-labelledby={id} {...props} />
    </div>
  );
}
