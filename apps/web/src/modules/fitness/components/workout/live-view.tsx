"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Exercise } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { toast } from "@repo/ui/components/sonner";
import * as edit from "../../lib/workout-edit";
import type { LastByExercise, WorkoutDraft } from "../../lib";
import { ExercisePicker } from "../exercise-picker";
import { CancelWorkout } from "./cancel-workout";
import { LiveExercise } from "./live-exercise";
import { RestBanner } from "./rest-banner";
import { SwapSheet } from "./swap-sheet";
import { WorkoutHeader } from "./workout-header";

/** The workout while it runs: clock, rest timer, the exercises and their sets. */
export function LiveView({
  draft,
  now,
  exercises,
  last,
  change,
  onFinish,
  onCancel,
}: {
  draft: WorkoutDraft;
  now: number;
  exercises: Exercise[];
  last: LastByExercise;
  change: (update: (d: WorkoutDraft) => WorkoutDraft) => void;
  onFinish: () => void;
  onCancel: () => void;
}) {
  const [picking, setPicking] = useState(false);
  const [swapping, setSwapping] = useState<string | null>(null);
  const sets = draft.exercises.flatMap((e) => e.sets);

  const remove = (key: string, name: string) => {
    const before = draft;
    change((d) => edit.removeLiveExercise(d, key));
    toast(`${name} removed`, { action: { label: "Undo", onClick: () => change(() => before) } });
  };

  return (
    <div className="flex max-w-2xl flex-col gap-stack">
      <WorkoutHeader
        name={draft.name}
        startedAt={draft.startedAt}
        now={now}
        done={sets.filter((s) => s.done).length}
        total={sets.length}
        onFinish={onFinish}
      />
      <RestBanner
        restUntil={draft.restUntil}
        now={now}
        onAdd={() => change((d) => edit.addRest(d, 30, Date.now()))}
        onSkip={() => change(edit.skipRest)}
      />
      {draft.exercises.map((live) => (
        <LiveExercise
          key={live.key}
          live={live}
          onSet={(i, patch) => change((d) => edit.editLiveSet(d, live.key, i, patch))}
          onToggle={(i) => change((d) => edit.toggleDone(d, live.key, i, Date.now()))}
          onRemoveSet={(i) => change((d) => edit.removeLiveSet(d, live.key, i))}
          onAddSet={() => change((d) => edit.addLiveSet(d, live.key))}
          onSwap={() => setSwapping(live.key)}
          onRemove={() => remove(live.key, live.exercise.name)}
        />
      ))}
      <Button type="button" variant="outline" onClick={() => setPicking(true)}>
        <Plus strokeWidth={1.75} />
        Add exercises
      </Button>
      <CancelWorkout onCancel={onCancel} />
      <ExercisePicker
        open={picking}
        onOpenChange={setPicking}
        exercises={exercises}
        onPick={(picked) => change((d) => edit.addLiveExercises(d, picked, last))}
      />
      <SwapSheet
        current={draft.exercises.find((e) => e.key === swapping)?.exercise ?? null}
        exercises={exercises}
        last={last}
        onPick={(to) => {
          if (swapping) change((d) => edit.swapLiveExercise(d, swapping, to, last));
          setSwapping(null);
        }}
        onClose={() => setSwapping(null)}
      />
    </div>
  );
}
