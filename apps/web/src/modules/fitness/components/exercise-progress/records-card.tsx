import type { ExerciseSession, Tracking } from "@repo/shared/fitness";
import { Card, CardTitle } from "@repo/ui/components/card";
import { bests, formatBestSet, formatMeasure, formatWorkoutDay, measureLabel } from "../../lib";

/** The best ever by each measure, with the set that did it and the day. */
export function RecordsCard({
  sessions,
  tracking,
}: {
  sessions: ExerciseSession[];
  tracking: Tracking;
}) {
  const records = bests(sessions, tracking);
  if (records.length === 0) return null;
  return (
    <Card variant="side" className="gap-2 p-card">
      <CardTitle>Records</CardTitle>
      <dl>
        {records.map((r) => (
          <div
            key={r.measure}
            className="flex items-baseline gap-3 border-t py-row first:border-t-0"
          >
            <dt className="min-w-0 flex-1 text-muted-foreground">
              {measureLabel(r.measure, tracking).record}
            </dt>
            <dd className="type-num text-right">
              {r.set && r.measure !== "estMax"
                ? formatBestSet(r.set, tracking)
                : formatMeasure(r.value, r.measure)}
            </dd>
            <dd className="type-small type-num w-24 text-right text-subtle">
              {formatWorkoutDay(r.finishedAt)}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
