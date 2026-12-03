"use client";

import { useState, type ComponentProps, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Input } from "@repo/ui/components/input";
import { cn } from "@repo/ui/lib/utils";
import { readNumber, showNumber, wheelValue } from "../../lib";
import { useHoldWheel } from "./use-hold-wheel";
import { WheelOverlay } from "./wheel-overlay";

/**
 * A number picked on a wheel that opens when held, stepped by the arrow keys. It can't be typed in: a phone's long
 * press would select the number instead of holding it. With `typing` it's a plain text field instead, no wheel.
 */
export function WheelInput({
  start,
  step,
  onPick,
  typing,
  className,
  ...props
}: ComponentProps<typeof Input> & {
  /** Where the wheel starts, read when it opens. */
  start: () => number;
  step: number;
  onPick: (value: string) => void;
  typing: boolean;
}) {
  const [from, setFrom] = useState(0);
  const valueAt = (steps: number) => wheelValue(from, steps, step);
  const { wheel, ref } = useHoldWheel({
    open: () => setFrom(start()),
    allowed: (steps) => valueAt(steps) !== null,
    pick: (steps) => onPick(showNumber(valueAt(steps))),
  });

  const stepBy = (e: KeyboardEvent, by: number) => {
    e.preventDefault();
    const next = wheelValue(start(), by, step);
    if (next !== null) onPick(showNumber(next));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp") stepBy(e, 1);
    if (e.key === "ArrowDown") stepBy(e, -1);
  };

  if (typing) return <Input className={className} {...props} />;

  const value = String(props.value ?? "");
  return (
    <>
      <div
        ref={ref}
        role="spinbutton"
        tabIndex={0}
        aria-label={props["aria-label"]}
        aria-valuenow={readNumber(value) ?? undefined}
        aria-valuetext={value || "Empty"}
        onKeyDown={onKeyDown}
        className={cn(
          // Looks like Input, but stays 44px tall: it is dragged like a wheel mid-set.
          "flex h-11 w-full min-w-0 cursor-ns-resize items-center rounded-md border border-input bg-input/30 px-2 text-sm outline-none select-none [-webkit-touch-callout:none] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30",
          wheel && "ring-2 ring-ring",
          className,
        )}
      >
        {value || <span className="text-muted-foreground">{props.placeholder}</span>}
      </div>
      {wheel ? createPortal(<WheelOverlay wheel={wheel} valueAt={valueAt} />, document.body) : null}
    </>
  );
}
