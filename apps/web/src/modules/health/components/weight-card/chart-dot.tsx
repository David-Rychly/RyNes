import { cn } from "@repo/ui/lib/utils";
import { formatDay } from "@/lib/days";
import { formatKg, type ChartPoint } from "../../lib";

/** One weigh-in on the chart. Hovering or focusing it says the day and the weight. */
export function ChartDot({ point, latest }: { point: ChartPoint; latest: boolean }) {
  const text = `${formatDay(point.day)}, ${formatKg(point.kg)}`;

  return (
    <button
      type="button"
      aria-label={text}
      className="group absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-ring"
      style={{ left: `${point.x}%`, top: `${point.y}%` }}
    >
      <span
        className={cn("rounded-full bg-primary ring-2 ring-card", latest ? "size-2.5" : "size-2")}
      />
      <span
        aria-hidden
        className={cn(
          "type-small type-num pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md bg-popover px-2 py-1 whitespace-nowrap text-popover-foreground shadow-float group-hover:block group-focus-visible:block",
          // Near an edge the label opens inwards, so it stays on the card.
          point.x < 20 ? "left-0" : point.x > 80 ? "right-0" : "left-1/2 -translate-x-1/2",
        )}
      >
        {text}
      </span>
    </button>
  );
}
