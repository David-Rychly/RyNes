import Link from "next/link";
import { History } from "lucide-react";
import type { WorkoutOverview } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { Card, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { formatDuration, formatVolume } from "../../lib";
import { WorkoutRow } from "../workout-row";

/** This week in three numbers, and the last few workouts. Before the first workout, a word on what comes. */
export function Overview({ overview: { week, recent } }: { overview: WorkoutOverview }) {
  const stats = [
    { value: String(week.workouts), label: week.workouts === 1 ? "workout" : "workouts" },
    { value: formatDuration(week.minutes), label: "training" },
    { value: formatVolume(week.volumeKg), label: "lifted" },
  ];

  return (
    <div className="flex max-w-2xl flex-col gap-stack">
      {recent.length ? (
        <Card variant="side" className="gap-3 p-card">
          <CardTitle>This week</CardTitle>
          <div className="grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="flex min-w-0 flex-col">
                <span className="type-stat">{s.value}</span>
                <span className="type-small text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
      <Card variant="side" className="gap-2 p-card">
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Recent</CardTitle>
          {recent.length ? (
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/fitness/workouts" />}
            >
              All workouts
            </Button>
          ) : null}
        </div>
        {recent.length ? (
          <ul>
            {recent.map((w) => (
              <WorkoutRow key={w.id} workout={w} />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<History />}
            title="No workouts yet"
            description="Finished workouts show up here, with the records you beat."
          />
        )}
      </Card>
    </div>
  );
}
