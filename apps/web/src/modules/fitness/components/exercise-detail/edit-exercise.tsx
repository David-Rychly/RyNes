"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import type { Exercise } from "@repo/shared/fitness";
import { Button } from "@repo/ui/components/button";
import { toast, Toaster } from "@repo/ui/components/sonner";
import { ExerciseDialog, type ExerciseActions } from "../exercise-form";

/** The Edit button on an exercise's page. After removing it, goes back to the list. */
export function EditExercise({
  exercise,
  movements,
  actions,
}: {
  exercise: Exercise;
  movements: string[];
  actions: ExerciseActions;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Pencil strokeWidth={1.75} />
        Edit
      </Button>
      <ExerciseDialog
        open={open}
        onOpenChange={setOpen}
        exercise={exercise}
        movements={movements}
        actions={{
          save: async (id, input) => {
            const result = await actions.save(id, input);
            if (result.status === "done") toast.success("Exercise saved");
            return result;
          },
          remove: actions.remove,
        }}
        onRemoved={() => router.push("/fitness/exercises")}
      />
      <Toaster />
    </>
  );
}
