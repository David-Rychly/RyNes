import Link from "next/link";
import { workingSets, type ExerciseSession, type Tracking } from "@repo/shared/fitness";
import { Card, CardTitle } from "@repo/ui/components/card";
import { formatSet, formatWorkoutDay, plural } from "../../lib";

const SHOWN = 5;

/** The last few times, newest first: the day, the workout, and each working set. */
export function SessionsCard({
  sessions,
  tracking,
}: {
  sessions: ExerciseSession[];
  tracking: Tracking;
}) {
  const latest = sessions.slice(-SHOWN).reverse();
  return (
    <Card variant="side" className="gap-2 p-card">
      <div className="flex items-baseline justify-between gap-3">
        <CardTitle>History</CardTitle>
        <span className="type-small text-muted-foreground">{plural(sessions.length, "time")}</span>
      </div>
      <ul>
        {latest.map((s) => (
          <li key={`${s.workoutId}-${s.finishedAt}`} className="border-t first:border-t-0">
            <Link
              href={`/fitness/workouts/${s.workoutId}`}
              className="-mx-2 flex items-start gap-3 rounded-md px-2 py-row outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{formatWorkoutDay(s.finishedAt)}</span>
                <span className="type-small text-muted-foreground">{s.workoutName}</span>
              </span>
              <span className="type-small type-num flex flex-col text-right">
                {workingSets(s.sets).map((set, i) => (
                  <span key={i}>{formatSet(set, tracking)}</span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
