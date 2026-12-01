"use client";

import { useState, useTransition } from "react";
import type { BodyPart, Exercise, ExerciseInput } from "@repo/shared/fitness";
import { parseExercise, toExerciseDraft, type ActionResult } from "../../lib";
import { ExerciseFormView } from "./exercise-form-view";

export type ExerciseActions = {
  save: (id: string | null, input: ExerciseInput) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** The form's state: the draft, saving, removing with a confirm step, and the error to show. */
export function ExerciseForm({
  exercise,
  bodyPart,
  movements,
  actions,
  onDone,
}: {
  exercise: Exercise | null;
  /** The body part a new exercise starts with. */
  bodyPart?: BodyPart;
  movements: string[];
  actions: ExerciseActions;
  /** Called after saving or cancelling; `removed` after a removal. */
  onDone: (removed?: boolean) => void;
}) {
  const [draft, setDraft] = useState(() => toExerciseDraft(exercise, bodyPart));
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>, removed = false) =>
    startTransition(async () => {
      const result = await action();
      if (result.status === "failed") setError(result.error);
      else onDone(removed);
    });

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = parseExercise(draft);
        if (!parsed.success) setError(parsed.error.issues[0]?.message ?? "Check the details.");
        else run(() => actions.save(exercise?.id ?? null, parsed.data));
      }}
    >
      <ExerciseFormView
        draft={draft}
        movements={movements}
        onChange={(patch) => {
          setDraft((d) => ({ ...d, ...patch }));
          setError(null);
        }}
        isEditing={exercise !== null}
        error={error}
        pending={pending}
        confirmRemove={confirmRemove}
        onRemove={() =>
          confirmRemove && exercise
            ? run(() => actions.remove(exercise.id), true)
            : setConfirmRemove(true)
        }
        onCancel={() => onDone()}
      />
    </form>
  );
}
