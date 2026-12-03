import type { WeightEntry } from "@repo/shared/health";
import { formatDay } from "@/lib/days";
import { formatKg, weightChart } from "../../lib";
import { ChartDot } from "./chart-dot";

const line = { vectorEffect: "non-scaling-stroke", fill: "none" } as const;

/**
 * Weight over time with the target as a dashed line. The lines stretch with the card; the dots and words are
 * placed over them, so they never distort.
 */
export function WeightChart({ weights, targetKg }: { weights: WeightEntry[]; targetKg: number }) {
  const { points, targetY, min, max } = weightChart(weights, targetKg);
  const first = points[0]!;
  const last = points.at(-1)!;

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="sr-only">
        Weight from {formatKg(first.kg)} on {formatDay(first.day)} to {formatKg(last.kg)} on{" "}
        {formatDay(last.day)}. Target {formatKg(targetKg)}.
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div
          aria-hidden
          className="type-small type-num flex h-44 flex-col justify-between text-muted-foreground"
        >
          <span className="-translate-y-1/2">{max}</span>
          <span className="translate-y-1/2">{min}</span>
        </div>
        <div className="relative mr-2 h-44">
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
            <path
              d={`M0 ${targetY}H100`}
              className="stroke-muted-foreground"
              strokeWidth={1}
              strokeDasharray="4 4"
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
          <span
            aria-hidden
            className="type-small absolute right-0 -translate-y-full text-muted-foreground"
            style={{ top: `${targetY}%` }}
          >
            Target {formatKg(targetKg)}
          </span>
          {points.map((point) => (
            <ChartDot key={point.day} point={point} latest={point === last} />
          ))}
        </div>
      </div>
      <div aria-hidden className="type-small flex justify-between pl-8 text-muted-foreground">
        <span>{formatDay(first.day)}</span>
        {points.length > 1 ? <span>{formatDay(last.day)}</span> : null}
      </div>
    </figure>
  );
}
