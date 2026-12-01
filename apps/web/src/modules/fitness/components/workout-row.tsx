import Link from "next/link";
import { Award, ChevronRight } from "lucide-react";
import type { WorkoutSummary } from "@repo/shared/fitness";
import { Badge } from "@repo/ui/components/badge";
import { plural, workoutLine } from "../lib";

/** One finished workout: its name, day, length and sets, and any records, linking to it. */
export function WorkoutRow({ workout }: { workout: WorkoutSummary }) {
  return (
    <li className="border-t first:border-t-0">
      <Link
        href={`/fitness/workouts/${workout.id}`}
        className="-mx-2 flex items-center gap-3 rounded-md px-2 py-row outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{workout.name}</span>
          <span className="type-small text-muted-foreground">{workoutLine(workout)}</span>
        </span>
        {workout.records ? (
          <Badge variant="success">
            <Award aria-hidden strokeWidth={1.75} />
            {plural(workout.records, "record")}
          </Badge>
        ) : null}
        <ChevronRight
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
          strokeWidth={1.75}
        />
      </Link>
    </li>
  );
}
