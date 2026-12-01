import { TrendingUp } from "lucide-react";
import type { ExerciseSession, Tracking } from "@repo/shared/fitness";
import { Card, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { ProgressCard } from "./progress-card";
import { RecordsCard } from "./records-card";
import { SessionsCard } from "./sessions-card";

/** The person's own progress on one exercise: a chart, the records and the last few times. */
export function ExerciseProgress({
  sessions,
  tracking,
  now,
}: {
  /** Oldest first. */
  sessions: ExerciseSession[];
  tracking: Tracking;
  /** Fixed time for stories; the browser's clock otherwise. */
  now?: number;
}) {
  if (sessions.length === 0) {
    return (
      <Card variant="side" className="gap-2 p-card">
        <CardTitle>Your progress</CardTitle>
        <EmptyState
          icon={<TrendingUp />}
          title="Nothing logged yet"
          description="Your best sets and a chart show up here after your first workout with it."
        />
      </Card>
    );
  }
  return (
    <>
      <ProgressCard sessions={sessions} tracking={tracking} now={now} />
      <RecordsCard sessions={sessions} tracking={tracking} />
      <SessionsCard sessions={sessions} tracking={tracking} />
    </>
  );
}
