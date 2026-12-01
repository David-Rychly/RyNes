import Link from "next/link";
import { Award, ChevronRight } from "lucide-react";
import type { DoneExercise } from "@repo/shared/fitness";
import { Badge } from "@repo/ui/components/badge";
import { Card } from "@repo/ui/components/card";
import { EQUIPMENT_LABEL } from "../../constants";
import { formatSet, measureLabel } from "../../lib";

/** One exercise of a finished workout: a link to its progress, its sets with warm-ups marked W, and the bests it beat. */
export function DoneExerciseCard({ done: { exercise, sets, records } }: { done: DoneExercise }) {
  let working = 0;
  return (
    <Card variant="side" className="gap-3 p-card" role="group" aria-label={exercise.name}>
      <Link
        href={`/fitness/exercises/${exercise.id}`}
        aria-label={`${exercise.name}, progress`}
        className="-m-2 flex items-center gap-2 rounded-md p-2 outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="type-h3">{exercise.name}</span>
          <span className="type-small text-muted-foreground">
            {EQUIPMENT_LABEL[exercise.equipment]}
          </span>
        </span>
        <span className="type-small flex shrink-0 items-center gap-1 text-muted-foreground">
          Progress
          <ChevronRight aria-hidden className="size-4" strokeWidth={1.75} />
        </span>
      </Link>
      {records.length ? (
        <div className="flex flex-wrap gap-1">
          {records.map((m) => (
            <Badge key={m} variant="success">
              <Award aria-hidden strokeWidth={1.75} />
              {measureLabel(m, exercise.tracking).record}
            </Badge>
          ))}
        </div>
      ) : null}
      <ol className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2 gap-y-1">
        {sets.map((s, i) => {
          const label = s.warmup ? "W" : String(++working);
          return (
            <li key={i} className="contents">
              <span
                className="type-num text-center text-muted-foreground"
                aria-label={s.warmup ? "Warm-up" : `Set ${label}`}
              >
                {label}
              </span>
              <span className="type-num">{formatSet(s, exercise.tracking)}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
