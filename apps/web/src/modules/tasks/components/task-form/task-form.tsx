"use client";

import { useState, useTransition } from "react";
import type { Task, TaskInput, TaskPerson } from "@repo/shared/tasks";
import type { TaskActionResult } from "../../actions";
import { blankTask, toInput } from "../../lib";
import { toDraft } from "./draft";
import { TaskFormView } from "./task-form-view";

/** The form's state: the draft, saving, deleting with a confirm step, and the error to show. */
export function TaskForm({
  task,
  people,
  onSave,
  onDelete,
  onDone,
}: {
  task: Task | null;
  people: TaskPerson[];
  onSave: (id: string | null, input: TaskInput) => Promise<TaskActionResult>;
  onDelete: (id: string) => Promise<TaskActionResult>;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState(() => toDraft(task ? toInput(task) : blankTask()));
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  function save() {
    if (!draft.title.trim()) {
      setError("Give the task a name.");
      return;
    }
    const minutes = Math.max(5, Math.round(Number(draft.minutes) || 0));
    startTransition(async () => {
      const result = await onSave(task?.id ?? null, { ...draft, title: draft.title.trim(), minutes });
      if (result.status === "failed") setError(result.error);
      else onDone();
    });
  }

  function remove() {
    if (!task) return;
    startTransition(async () => {
      const result = await onDelete(task.id);
      if (result.status === "failed") setError(result.error);
      else onDone();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <TaskFormView
        draft={draft}
        onChange={(patch) => {
          setDraft((d) => ({ ...d, ...patch }));
          if (patch.title?.trim()) setError(null);
        }}
        people={people}
        isEditing={task !== null}
        error={error}
        pending={pending}
        confirmDelete={confirmDelete}
        onDelete={() => (confirmDelete ? remove() : setConfirmDelete(true))}
        onCancel={onDone}
      />
    </form>
  );
}
