import type { ComponentProps, ReactNode } from "react";
import { Toggle } from "@repo/ui/components/toggle";
import { cn } from "@repo/ui/lib/utils";

/** A filter choice in a row of pills. Selected shows tinted. */
export function TogglePill({
  pressed,
  className,
  ...props
}: Omit<ComponentProps<typeof Toggle>, "variant" | "pressed"> & { pressed: boolean }) {
  return (
    <Toggle
      variant="outline"
      size="sm"
      pressed={pressed}
      className={cn(
        "aria-pressed:border-transparent aria-pressed:bg-primary-soft aria-pressed:text-primary-strong aria-pressed:hover:bg-primary-soft",
        !pressed && "text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** One row of pills with a visible label, read out as a group. */
export function PillGroup({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <span id={id} className="type-small text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
