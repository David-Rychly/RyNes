"use client";

import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TaskInput, type Task, type TaskPerson } from "@repo/shared/tasks";
import type { TaskActionResult } from "../../actions";
import { blankTask, toInput } from "../../lib";
import { TaskFormView } from "./task-form-view";

/** The form's state: the fields, saving, and deleting with a confirm step. */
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
  const form = useForm({
    resolver: zodResolver(TaskInput),
    defaultValues: task ? toInput(task) : blankTask(),
  });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();

  /** Runs a save or delete, then closes, or shows what went wrong above the buttons. */
  const run = (send: () => Promise<TaskActionResult>) =>
    startTransition(async () => {
      const result = await send();
      if (result.status === "failed") form.setError("root", { message: result.error });
      else onDone();
    });

  const onSubmit = form.handleSubmit((input) => run(() => onSave(task?.id ?? null, input)));

  function remove() {
    if (!task) return;
    if (!confirmDelete) return setConfirmDelete(true);
    form.clearErrors("root");
    run(() => onDelete(task.id));
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate>
        <TaskFormView
          people={people}
          isEditing={task !== null}
          pending={pending}
          confirmDelete={confirmDelete}
          onDelete={remove}
          onCancel={onDone}
        />
      </form>
    </FormProvider>
  );
}
