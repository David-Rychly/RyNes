"use client";

import type { Task, TaskInput, TaskPerson } from "@repo/shared/tasks";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import type { TaskActionResult } from "../../actions";
import { TaskForm } from "./task-form";

/** Adds a task (`task` null) or edits one. The form is mounted only while open, so it starts clean every time. */
export function TaskDialog({
  open,
  onOpenChange,
  task,
  people,
  onSave,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  people: TaskPerson[];
  onSave: (id: string | null, input: TaskInput) => Promise<TaskActionResult>;
  onDelete: (id: string) => Promise<TaskActionResult>;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        {open ? (
          <TaskForm
            key={task?.id ?? "new"}
            task={task}
            people={people}
            onSave={onSave}
            onDelete={onDelete}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
