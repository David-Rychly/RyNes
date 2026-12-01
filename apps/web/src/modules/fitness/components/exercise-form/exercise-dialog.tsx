"use client";

import type { BodyPart, Exercise } from "@repo/shared/fitness";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import { ExerciseForm, type ExerciseActions } from "./exercise-form";

/** Adds an exercise (`exercise` null) or edits one. The form is mounted only while open, so it starts clean. */
export function ExerciseDialog({
  open,
  onOpenChange,
  exercise,
  bodyPart,
  movements,
  actions,
  onRemoved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: Exercise | null;
  bodyPart?: BodyPart;
  movements: string[];
  actions: ExerciseActions;
  onRemoved?: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        {open ? (
          <ExerciseForm
            key={exercise?.id ?? "new"}
            exercise={exercise}
            bodyPart={bodyPart}
            movements={movements}
            actions={actions}
            onDone={(removed) => {
              onOpenChange(false);
              if (removed) onRemoved?.();
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
