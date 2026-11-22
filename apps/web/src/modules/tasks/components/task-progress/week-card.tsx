import type { StreakStats } from "@repo/shared/tasks";
import { Card, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Progress } from "@repo/ui/components/progress";
import { formatMinutes } from "../../lib";

/** Tasks finished in the last 7 days against the weekly goal. */
export function WeekCard({ stats, who }: { stats: StreakStats; who: string | null }) {
  const pct = Math.min(100, Math.round((stats.weekDone / stats.weekGoal) * 100));
  return (
    <Card variant="side">
      <CardHeader>
        <CardTitle>Last 7 days</CardTitle>
      </CardHeader>
      <div className="flex items-baseline gap-2">
        <span className="type-stat">{stats.weekDone}</span>
        <span className="text-muted-foreground">
          of <span className="type-num">{stats.weekGoal}</span> tasks done
        </span>
      </div>
      <Progress value={pct} aria-label="Weekly goal" />
      <p className="type-small text-muted-foreground">
        {stats.weekDone === 0 ? (
          "Nothing ticked off in the last 7 days."
        ) : (
          <>
            <span className="type-num">{formatMinutes(stats.weekMinutes)}</span> of chores off{" "}
            {who ? `${who}'s` : "your"} plate.
          </>
        )}
      </p>
    </Card>
  );
}
