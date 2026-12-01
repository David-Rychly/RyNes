"use client";

import { useState } from "react";
import type { BodyPart, Exercise } from "@repo/shared/fitness";
import { toast, Toaster } from "@repo/ui/components/sonner";
import { movementsOf } from "../lib";
import { ExerciseDialog, type ExerciseActions } from "./exercise-form";
import { ExerciseList } from "./exercise-list";

/** The exercise list and the dialog that adds exercises. Changing one happens on its own page. */
export function ExercisesBoard({
  exercises,
  canEdit,
  actions,
}: {
  exercises: Exercise[];
  canEdit: boolean;
  actions: ExerciseActions;
}) {
  const [dialog, setDialog] = useState<{ open: boolean; bodyPart?: BodyPart }>({ open: false });

  return (
    <>
      <ExerciseList
        exercises={exercises}
        onAdd={canEdit ? (bodyPart) => setDialog({ open: true, bodyPart }) : undefined}
      />
      <ExerciseDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        exercise={null}
        bodyPart={dialog.bodyPart}
        movements={movementsOf(exercises)}
        actions={{
          ...actions,
          save: async (id, input) => {
            const result = await actions.save(id, input);
            if (result.status === "done") toast.success(`${input.name} added`);
            return result;
          },
        }}
      />
      <Toaster />
    </>
  );
}
