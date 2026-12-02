import { cn } from "@repo/ui/lib/utils";
import { showNumber } from "../../lib";
import { ROW_PX, type WheelState } from "./use-hold-wheel";

/** Rows shown each side of the middle one. */
const REACH = 4;

/**
 * The open wheel over a field: a fixed band on the field marks the value that letting go keeps, and the values
 * roll through it with the finger, lower above and higher below, fading toward the edges.
 */
export function WheelOverlay({
  wheel: { top, left, width, steps, pos },
  valueAt,
}: {
  wheel: WheelState;
  valueAt: (steps: number) => number | null;
}) {
  const rows = Array.from({ length: REACH * 2 + 3 }, (_, i) => steps - REACH - 1 + i).flatMap(
    (k) => {
      const value = valueAt(k);
      return value === null ? [] : [{ k, value }];
    },
  );
  const columnWidth = Math.max(width + 16, 72);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-background/40">
      <div
        className="absolute overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-float"
        style={{
          top: top - (REACH + 0.5) * ROW_PX,
          left: left - 8,
          width: columnWidth,
          height: (REACH * 2 + 1) * ROW_PX,
        }}
      >
        <div
          className="absolute inset-x-1 rounded-md bg-primary"
          style={{ top: REACH * ROW_PX + 2, height: ROW_PX - 4 }}
        />
        {rows.map(({ k, value }) => {
          const away = Math.abs(k - pos);
          return (
            <div
              key={k}
              className={cn(
                "type-num absolute inset-x-0 grid place-items-center will-change-transform",
                k === steps && "type-h3 text-primary-foreground",
              )}
              style={{
                height: ROW_PX,
                transform: `translateY(${(REACH + k - pos) * ROW_PX}px)`,
                opacity: Math.max(0.15, 1 - away * 0.2),
              }}
            >
              {showNumber(value)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
