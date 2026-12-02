import { cn } from "@repo/ui/lib/utils";
import { showNumber } from "../../lib";
import { ROW_PX, type WheelState } from "./use-hold-wheel";

/** Rows shown each side of the picked one. */
const REACH = 5;

/**
 * The open wheel over a field: the picked value stays on the field in the scheme color, lower values above,
 * higher below, and the rows roll past it as the finger turns the wheel.
 */
export function WheelOverlay({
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
            "type-num absolute grid place-items-center rounded-md transition-[top,opacity,transform] duration-100",
            k === steps
              ? "type-h3 scale-110 bg-primary text-primary-foreground shadow-float"
              : "bg-popover text-popover-foreground",
          )}
          style={{
            top: top + (k - steps) * ROW_PX - ROW_PX / 2 + 2,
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
