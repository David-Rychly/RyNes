"use client";

import { useState, type ComponentProps, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Input } from "@repo/ui/components/input";
import { cn } from "@repo/ui/lib/utils";
import { readNumber, showNumber, wheelValue } from "../../lib";
import { useHoldWheel } from "./use-hold-wheel";
import { WheelOverlay } from "./wheel-overlay";

/**
 * A number that opens a wheel when held: lower values above, higher below. With `typing` it's also a text field;
 * without, it can't be typed in (a phone's long press would select the number instead of holding it), and the
 * arrow keys step it.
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
  const look = cn("[-webkit-touch-callout:none]", wheel && "ring-2 ring-ring", className);

  const stepBy = (e: KeyboardEvent, by: number) => {
    e.preventDefault();
    const next = wheelValue(start(), by, step);
    if (next !== null) onPick(showNumber(next));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp") stepBy(e, 1);
    if (e.key === "ArrowDown") stepBy(e, -1);
  };

  const value = String(props.value ?? "");
  const field = typing ? (
    <Input ref={ref} className={look} {...props} />
  ) : (
    <div
      ref={ref}
      role="spinbutton"
      tabIndex={0}
      aria-label={props["aria-label"]}
      aria-valuenow={readNumber(value) ?? undefined}
      aria-valuetext={value || "Empty"}
      onKeyDown={onKeyDown}
      className={cn(
        "flex h-11 w-full min-w-0 cursor-ns-resize items-center rounded-md border border-input bg-secondary px-3.5 text-[15px] outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:text-sm",
        look,
      )}
    >
      {value || <span className="text-muted-foreground">{props.placeholder}</span>}
    </div>
  );

  return (
    <>
      {field}
      {wheel ? createPortal(<WheelOverlay wheel={wheel} valueAt={valueAt} />, document.body) : null}
    </>
  );
}
