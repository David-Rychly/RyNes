"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Exercise, Template, TemplateInput, WorkoutInput } from "@repo/shared/fitness";
import type { ScheduleNotification } from "@repo/shared/notifications";
import { toast, Toaster } from "@repo/ui/components/sonner";
import {
  templateUpdate,
  toWorkoutInput,
  type CreatedResult,
  type LastByExercise,
  type WorkoutDraft,
} from "../../lib";
import { FinishView } from "./finish-view";
import { LiveView } from "./live-view";
import { useNow } from "./use-now";
import { REST_TAG, useRestNotification } from "./use-rest-notification";
import { useWorkout } from "./use-workout";

export type WorkoutActions = {
  save: (input: WorkoutInput) => Promise<CreatedResult>;
  updateTemplate: (id: string, input: TemplateInput) => Promise<CreatedResult>;
  /** Schedules or (with null) cancels a push by tag; left out in stories. */
  notify?: (
    tag: string,
    notification: Omit<ScheduleNotification, "tag"> | null,
  ) => Promise<unknown>;
};

/** A workout from start to saved: the live view, then the finish view. Browser only (see WorkoutLoader). */
export function WorkoutScreen({
  userId,
  template,
  last,
  exercises,
  actions,
  persist = true,
  initial,
  initialStage = "live",
}: {
  userId: string;
  /** The template to start from when no workout is running on this phone; null for an empty one. */
  template: Template | null;
  last: LastByExercise;
  exercises: Exercise[];
  actions: WorkoutActions;
  persist?: boolean;
  initial?: WorkoutDraft;
  initialStage?: "live" | "finish";
}) {
  const router = useRouter();
  const { draft, change, discard } = useWorkout({ userId, template, last, persist, initial });
  const now = useNow();
  const [stage, setStage] = useState(initialStage);
  useRestNotification(draft, actions.notify);
  const end = () => {
    discard();
    actions.notify?.(REST_TAG, null).catch(() => {});
  };

  const leave = () => {
    end();
    router.push("/fitness");
  };

  // The workout is forgotten on the phone only once the server has it.
  const save = async (update: boolean) => {
    const saved = await actions.save(toWorkoutInput(draft, new Date()));
    if (saved.status === "failed") return `${saved.error} The workout stays on this phone.`;
    if (update && draft.plan) {
      const updated = await actions.updateTemplate(draft.plan.id, templateUpdate(draft));
      if (updated.status === "failed") {
        toast.error(`Workout saved, but the template wasn't updated. ${updated.error}`);
      }
    }
    toast.success(`${draft.name} saved`);
    end();
    router.push(`/fitness/workouts/${saved.id}`);
    return null;
  };

  return (
    <>
      {stage === "finish" ? (
        <FinishView
          draft={draft}
          now={now}
          onNote={(note) => change((d) => ({ ...d, note }))}
          onBack={() => setStage("live")}
          onSave={save}
        />
      ) : (
        <LiveView
          draft={draft}
          now={now}
          exercises={exercises}
          last={last}
          change={change}
          onFinish={() => setStage("finish")}
          onCancel={leave}
        />
      )}
      <Toaster />
    </>
  );
}
