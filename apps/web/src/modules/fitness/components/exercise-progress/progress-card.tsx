"use client";

import { useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { MEASURES, type ExerciseSession, type Measure, type Tracking } from "@repo/shared/fitness";
import { Card, CardTitle } from "@repo/ui/components/card";
import {
  RANGES,
  defaultRange,
  formatMeasure,
  formatWorkoutDay,
  measureLabel,
  progressChart,
  type Range,
} from "../../lib";
import { ProgressChart } from "./progress-chart";
import { Toggle } from "../toggle";

/** The chart, with what it measures and how far back it looks, headed by the best in that time. */
export function ProgressCard({
  sessions,
  tracking,
  now: fixedNow,
}: {
  sessions: ExerciseSession[];
  tracking: Tracking;
  now?: number;
}) {
  const [now] = useState(() => new Date(fixedNow ?? Date.now()));
  const measures = MEASURES[tracking].slice(0, 3);
  const [measure, setMeasure] = useState(measures[0]!);
  const [range, setRange] = useState<Range>(() => defaultRange(sessions, now));
  const chart = progressChart(sessions, measure, range, now);
  const label = measureLabel(measure, tracking);

  const points = chart?.points ?? [];
  const best = Math.max(...points.map((p) => p.value));
  const change = points.length > 1 ? points.at(-1)!.value - points[0]!.value : 0;
  const since = points[0] ? formatWorkoutDay(points[0].at) : "";
  const Trend = change < 0 ? TrendingDown : TrendingUp;

  return (
    <Card variant="side" className="gap-4 p-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Progress</CardTitle>
        <Toggle label="Range" options={RANGES} value={range} onChange={setRange} />
      </div>
      {measures.length > 1 ? (
        <Toggle
          label="Measure"
          options={
            Object.fromEntries(
              measures.map((m) => [m, { label: measureLabel(m, tracking).chart }]),
            ) as Record<Measure, { label: string }>
          }
          value={measure}
          onChange={setMeasure}
          wide
        />
      ) : null}
      {chart ? (
        <>
          <div className="flex flex-col">
            <span className="type-stat">{formatMeasure(best, measure)}</span>
            <span className="type-small flex flex-wrap items-center gap-1 text-muted-foreground">
              Best {label.chart.toLowerCase()} in this time
              {change ? (
                <span className="inline-flex items-center gap-1">
                  <Trend aria-hidden className="size-4" strokeWidth={1.75} />
                  {change > 0 ? "up" : "down"}{" "}
                  {formatMeasure(Math.abs(Math.round(change * 10) / 10), measure)} since {since}
                </span>
              ) : null}
            </span>
          </div>
          <ProgressChart {...chart} measure={measure} label={label.chart} />
        </>
      ) : (
        <p className="type-small text-muted-foreground">
          Nothing to show for {label.chart.toLowerCase()} in this time. Try a longer range.
        </p>
      )}
    </Card>
  );
}
