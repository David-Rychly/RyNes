"use client";

import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { BodyPart, Exercise, ExerciseInput } from "@repo/shared/fitness";
import { ExerciseDraftSchema, toExerciseDraft, type ActionResult } from "../../lib";
import { ExerciseFormView } from "./exercise-form-view";

export type ExerciseActions = {
  save: (id: string | null, input: ExerciseInput) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

/** The form's state: the fields, saving, and removing with a confirm step. */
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
  const form = useForm({
    resolver: zodResolver(ExerciseDraftSchema),
    defaultValues: toExerciseDraft(exercise, bodyPart),
  });
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>, removed = false) =>
    startTransition(async () => {
      const result = await action();
      if (result.status === "failed") form.setError("root", { message: result.error });
      else onDone(removed);
    });

  const onSubmit = form.handleSubmit((input) => run(() => actions.save(exercise?.id ?? null, input)));

  function remove() {
    if (!exercise) return;
    if (!confirmRemove) return setConfirmRemove(true);
    form.clearErrors("root");
    run(() => actions.remove(exercise.id), true);
  }

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={onSubmit}>
        <ExerciseFormView
          movements={movements}
          isEditing={exercise !== null}
          pending={pending}
          confirmRemove={confirmRemove}
          onRemove={remove}
          onCancel={() => onDone()}
        />
      </form>
    </FormProvider>
  );
}
