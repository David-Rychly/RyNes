"use client";

import type { WeightEntry } from "@repo/shared/health";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { StatValue } from "@/components/dashboard/stat-card";
import { formatKg, lostKg, type ActionResult } from "../../lib";
import { LogWeight } from "./log-weight";
import { WeightChart } from "./weight-chart";
import { WeightHistory } from "./weight-history";

/** Where the weight stands, how it has moved, and a new weigh-in. */
export function WeightCard({
  weights,
  targetKg,
  today,
  onSave,
  onRemove,
}: {
  /** Oldest first, at least one. */
  weights: WeightEntry[];
  targetKg: number;
  today: string;
  onSave: (day: string, kg: number) => Promise<ActionResult>;
  onRemove: (day: string) => void;
}) {
  const latest = weights.at(-1)!;
  const toGo = Math.round((latest.kg - targetKg) * 10) / 10;
  const lost = lostKg(weights);
  const progress = toGo > 0 ? `${formatKg(toGo)} to go` : "Target reached";
  const moved =
    lost === 0 ? null : `${formatKg(Math.abs(lost))} ${lost > 0 ? "down" : "up"} since you started`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Weight</h2>
        </CardTitle>
      </CardHeader>
      <StatValue
        // A lone figure: tabular widths would space out the decimal point.
        value={<span className="proportional-nums">{formatKg(latest.kg)}</span>}
        meta={moved ? `${progress}, ${moved}` : progress}
      />
      <WeightChart weights={weights} targetKg={targetKg} />
      {weights.length < 2 ? (
        <p className="type-small text-muted-foreground">
          Weigh in again next week to see the trend.
        </p>
      ) : null}
      <LogWeight today={today} onSave={onSave} />
      <WeightHistory weights={weights} onRemove={onRemove} />
    </Card>
  );
}
