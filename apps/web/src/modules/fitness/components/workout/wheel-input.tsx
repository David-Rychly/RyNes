"use client";

import { useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { Input } from "@repo/ui/components/input";
import { cn } from "@repo/ui/lib/utils";
import { showNumber, wheelValue } from "../../lib";
import { ROW_PX, useHoldWheel, type WheelState } from "./use-hold-wheel";

/** Rows shown each side of the picked one. */
const REACH = 5;

/** A number field that also opens a wheel when held: lower values above, higher below. */
export function WheelInput({
  start,
  step,
  onPick,
  className,
  ...props
}: ComponentProps<typeof Input> & {
  /** Where the wheel starts, read when it opens. */
  start: () => number;
  step: number;
  onPick: (value: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [from, setFrom] = useState(0);
  const valueAt = (steps: number) => wheelValue(from, steps, step);
  const wheel = useHoldWheel(ref, {
    open: () => setFrom(start()),
    allowed: (steps) => valueAt(steps) !== null,
    pick: (steps) => onPick(showNumber(valueAt(steps))),
  });

  return (
    <>
      <Input
        ref={ref}
        className={cn("[-webkit-touch-callout:none]", wheel && "ring-2 ring-ring", className)}
        {...props}
      />
      {wheel ? createPortal(<Wheel wheel={wheel} valueAt={valueAt} />, document.body) : null}
    </>
  );
}

function Wheel({
  wheel: { top, left, width, steps },
  valueAt,
}: {
  wheel: WheelState;
  valueAt: (steps: number) => number | null;
}) {
  const rows = Array.from({ length: REACH * 2 + 1 }, (_, i) => steps - REACH + i).flatMap((k) => {
    const value = valueAt(k);
    return value === null ? [] : [{ k, value }];
  });
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-background/40">
      {rows.map(({ k, value }) => (
        <div
          key={k}
          className={cn(
            "type-num absolute grid place-items-center rounded-md transition-[opacity,transform]",
            k === steps
              ? "type-h3 scale-110 bg-primary text-primary-foreground shadow-float"
              : "bg-popover text-popover-foreground",
          )}
          style={{
            top: top + k * ROW_PX - ROW_PX / 2 + 2,
            left: left - 8,
            width: Math.max(width + 16, 72),
            height: ROW_PX - 4,
            opacity: k === steps ? 1 : Math.max(0.25, 1 - Math.abs(k - steps) * 0.15),
          }}
        >
          {showNumber(value)}
        </div>
      ))}
    </div>
  );
}
