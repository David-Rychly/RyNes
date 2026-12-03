import type { Measure } from "@repo/shared/fitness";
import { cn } from "@repo/ui/lib/utils";
import { formatMeasure, formatWorkoutDay, type ProgressPoint } from "../../lib";

const line = { vectorEffect: "non-scaling-stroke", fill: "none" } as const;

/** Past this many workouts the dots would crowd the line; only the latest keeps one. */
const MAX_DOTS = 40;

/** One measure over time. The line stretches with the card; dots and words sit over it, so they never distort. */
export function ProgressChart({
  points,
  min,
  max,
  measure,
  label,
}: {
  points: ProgressPoint[];
  min: number;
  max: number;
  measure: Measure;
  /** What the line shows, for screen readers. */
  label: string;
}) {
  const first = points[0]!;
  const last = points.at(-1)!;
  const dots = points.length > MAX_DOTS ? [last] : points;
  const say = (p: ProgressPoint) => `${formatWorkoutDay(p.at)}, ${formatMeasure(p.value, measure)}`;

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="sr-only">
        {label} from {say(first)} to {say(last)}.
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div
          aria-hidden
          className="type-small type-num flex h-40 flex-col justify-between text-muted-foreground"
        >
          <span className="-translate-y-1/2">{max}</span>
          <span className="translate-y-1/2">{min}</span>
        </div>
        <div className="relative mr-2 h-40">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-0 size-full overflow-visible"
          >
            <path
              d="M0 0H100M0 50H100M0 100H100"
              className="stroke-border"
              strokeWidth={1}
              {...line}
            />
            <polyline
              points={points.map((p) => `${p.x},${p.y}`).join(" ")}
              className="stroke-primary-strong"
              strokeWidth={2}
              strokeLinejoin="round"
              {...line}
            />
          </svg>
          {dots.map((p) => (
            <button
              key={p.at}
              type="button"
              aria-label={say(p)}
              className="group absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-ring"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <span
                className={cn(
                  "rounded-full bg-primary ring-2 ring-card",
                  p === last ? "size-2.5" : "size-2",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "type-small type-num pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md bg-popover px-2 py-1 whitespace-nowrap text-popover-foreground shadow-float group-hover:block group-focus-visible:block",
                  p.x < 20 ? "left-0" : p.x > 80 ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
              >
                {say(p)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden className="type-small flex justify-between pl-8 text-muted-foreground">
        <span>{formatWorkoutDay(first.at)}</span>
        {points.length > 1 ? <span>{formatWorkoutDay(last.at)}</span> : null}
      </div>
    </figure>
  );
}
