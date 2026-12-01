import type { WorkoutDetail as Workout } from "@repo/shared/fitness";
import { volumeKg, workingSets } from "@repo/shared/fitness";
import { Card, CardTitle } from "@repo/ui/components/card";
import { Toaster } from "@repo/ui/components/sonner";
import { formatDuration, formatVolume, minutesBetween, type ActionResult } from "../../lib";
import { SupersetList } from "../superset-list";
import { DeleteWorkout } from "./delete-workout";
import { DoneExerciseCard } from "./done-exercise-card";

/** A finished workout: how long and how much, the note, then each exercise's sets and records. */
export function WorkoutDetail({
  workout,
  remove,
}: {
  workout: Workout;
  /** Deletes it; left out for someone who may only look. */
  remove?: (id: string) => Promise<ActionResult>;
}) {
  const sets = workout.exercises.flatMap((e) => e.sets);
  const records = workout.exercises.reduce((n, e) => n + e.records.length, 0);
  const stats = [
    { value: formatDuration(minutesBetween(workout.startedAt, workout.finishedAt)), label: "time" },
    { value: String(workingSets(sets).length), label: "sets" },
    { value: formatVolume(volumeKg(sets)), label: "lifted" },
    { value: String(records), label: records === 1 ? "record" : "records" },
  ];

  return (
    <div className="flex max-w-2xl flex-col gap-stack">
      <Card className="gap-4 p-card">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col">
              <span className="type-stat">{s.value}</span>
              <span className="type-small text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>
        {workout.note ? (
          <div className="flex flex-col gap-1">
            <CardTitle>Note</CardTitle>
            <p className="max-w-[70ch] whitespace-pre-line text-muted-foreground">{workout.note}</p>
          </div>
        ) : null}
      </Card>
      <SupersetList
        items={workout.exercises.map((e, i) => ({ ...e, key: String(i), name: e.exercise.name }))}
        render={(done) => <DoneExerciseCard key={done.key} done={done} />}
      />
      {remove ? <DeleteWorkout id={workout.id} name={workout.name} remove={remove} /> : null}
      <Toaster />
    </div>
  );
}
