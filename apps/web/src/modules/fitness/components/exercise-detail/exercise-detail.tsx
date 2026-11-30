import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, TrendingUp } from "lucide-react";
import type { Exercise } from "@repo/shared/fitness";
import { Badge } from "@repo/ui/components/badge";
import { Card, CardTitle } from "@repo/ui/components/card";
import { EmptyState } from "@repo/ui/components/empty-state";
import { BODY_PART_LABEL, EQUIPMENT_LABEL, TRACKING_HINT } from "../../constants";
import { ExerciseMedia } from "./exercise-media";

/** One exercise: what it works, how to do it, and the same move with other equipment. */
export function ExerciseDetail({
  exercise,
  variants,
  actions,
}: {
  exercise: Exercise;
  /** Other exercises with the same movement. */
  variants: Exercise[];
  /** The edit button, when the person may change it. */
  actions?: ReactNode;
}) {
  const parts = [exercise.bodyPart, ...exercise.alsoWorks];
  return (
    <div className="grid max-w-5xl items-start gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card className="gap-4 p-card">
        <div className="flex flex-wrap items-center gap-2">
          {parts.map((p) => (
            <Badge key={p}>
              {BODY_PART_LABEL[p]}
            </Badge>
          ))}
          <Badge variant="outline">{EQUIPMENT_LABEL[exercise.equipment]}</Badge>
          {actions ? <div className="ml-auto">{actions}</div> : null}
        </div>
        <ExerciseMedia exercise={exercise} />
        <div className="flex flex-col gap-2">
          <CardTitle>How to do it</CardTitle>
          <p className="max-w-[70ch] text-muted-foreground">
            {exercise.description || "No description yet."}
          </p>
          <p className="type-small text-subtle">{TRACKING_HINT[exercise.tracking]}</p>
        </div>
      </Card>
      <div className="flex min-w-0 flex-col gap-stack">
        <Card variant="side" className="gap-2 p-card">
          <CardTitle>Your progress</CardTitle>
          <EmptyState
            icon={<TrendingUp />}
            title="Nothing logged yet"
            description="Your best sets and a chart show up here after your first workout with it."
          />
        </Card>
        {variants.length > 0 ? (
          <Card variant="side" className="gap-2 p-card">
            <CardTitle>{exercise.movement} with other equipment</CardTitle>
            <ul>
              {variants.map((v) => (
                <li key={v.id} className="border-t first:border-t-0">
                  <Link
                    href={`/fitness/exercises/${v.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-md px-2 py-row hover:bg-secondary"
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-semibold">{v.name}</span>
                      <span className="type-small text-muted-foreground">
                        {EQUIPMENT_LABEL[v.equipment]}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-5 text-muted-foreground"
                      strokeWidth={1.75}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
